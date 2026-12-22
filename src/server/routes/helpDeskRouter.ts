import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId } from './studentAuthRouter';
import { requireAdminAuth } from '../middleware/adminAuth';

export const helpDeskRouter = Router();

let schemaEnsured = false;

async function ensureHelpDeskSchema(): Promise<void> {
  if (schemaEnsured || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS help_desk_tickets (
      id TEXT PRIMARY KEY,
      aspirant_id TEXT NOT NULL,
      aspirant_name TEXT NOT NULL DEFAULT 'UPSC Aspirant',
      aspirant_email TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Normal',
      status TEXT NOT NULL DEFAULT 'Open',
      attachment_name TEXT DEFAULT '',
      admin_reply TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_help_desk_aspirant ON help_desk_tickets (aspirant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_help_desk_status ON help_desk_tickets (status, created_at DESC);
  `);
  schemaEnsured = true;
}

// GET /api/help-desk/tickets — student's own tickets
helpDeskRouter.get('/tickets', async (req: Request, res: Response) => {
  try {
    const aspirantId = getOptionalStudentId(req);
    if (!aspirantId || aspirantId === 'aspirant-current') {
      return res.json({ success: true, tickets: [], source: 'anonymous' });
    }
    if (!isPostgresEnabled()) {
      return res.json({ success: true, tickets: [], source: 'local-fallback' });
    }
    await ensureHelpDeskSchema();
    const result = await getPool().query(
      `SELECT id, aspirant_id, aspirant_name, aspirant_email, category, subject, description,
              priority, status, attachment_name, admin_reply, created_at, updated_at
       FROM help_desk_tickets
       WHERE aspirant_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [aspirantId]
    );
    return res.json({ success: true, tickets: result.rows, source: 'postgres' });
  } catch (err: any) {
    console.error('GET /api/help-desk/tickets error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load support tickets.' });
  }
});

// POST /api/help-desk/tickets — raise a new support ticket
helpDeskRouter.post('/tickets', async (req: Request, res: Response) => {
  try {
    const aspirantId = getOptionalStudentId(req);
    const {
      ticketId,
      aspirantName,
      aspirantEmail,
      category,
      subject,
      description,
      priority = 'Normal',
      attachmentName = '',
    } = req.body || {};

    const cleanSubject = String(subject || '').trim();
    const cleanDescription = String(description || '').trim();
    const cleanCategory = String(category || 'technical-support').trim();

    if (!cleanSubject || !cleanDescription) {
      return res.status(400).json({
        success: false,
        message: 'Subject and description are required to raise a ticket.',
      });
    }

    const id =
      typeof ticketId === 'string' && ticketId.trim()
        ? ticketId.trim()
        : `NT-TKT-${crypto.randomInt(10000, 99999)}`;

    if (!isPostgresEnabled()) {
      return res.status(201).json({
        success: true,
        source: 'local-fallback',
        ticket: {
          id,
          aspirant_id: aspirantId,
          aspirant_name: String(aspirantName || 'UPSC Aspirant').trim(),
          aspirant_email: String(aspirantEmail || '').trim(),
          category: cleanCategory,
          subject: cleanSubject,
          description: cleanDescription,
          priority: String(priority || 'Normal'),
          status: 'Open',
          attachment_name: String(attachmentName || ''),
          created_at: new Date().toISOString(),
        },
      });
    }

    await ensureHelpDeskSchema();
    const result = await getPool().query(
      `INSERT INTO help_desk_tickets
         (id, aspirant_id, aspirant_name, aspirant_email, category, subject, description, priority, status, attachment_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Open', $9)
       RETURNING *`,
      [
        id,
        aspirantId,
        String(aspirantName || 'UPSC Aspirant').trim(),
        String(aspirantEmail || '').trim(),
        cleanCategory,
        cleanSubject,
        cleanDescription,
        String(priority || 'Normal'),
        String(attachmentName || ''),
      ]
    );

    return res.status(201).json({
      success: true,
      source: 'postgres',
      ticket: result.rows[0],
    });
  } catch (err: any) {
    console.error('POST /api/help-desk/tickets error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit support ticket.' });
  }
});

// GET /api/help-desk/admin/tickets — all tickets for admin portal
helpDeskRouter.get('/admin/tickets', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, tickets: [], source: 'local-fallback' });
    }
    await ensureHelpDeskSchema();
    const result = await getPool().query(
      `SELECT * FROM help_desk_tickets ORDER BY created_at DESC LIMIT 200`
    );
    return res.json({ success: true, tickets: result.rows, source: 'postgres' });
  } catch (err: any) {
    console.error('GET /api/help-desk/admin/tickets error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load admin tickets.' });
  }
});

// PATCH /api/help-desk/admin/tickets/:id — update ticket status or reply
helpDeskRouter.patch('/admin/tickets/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback' });
    }
    await ensureHelpDeskSchema();
    const { status, adminReply } = req.body || {};
    const result = await getPool().query(
      `UPDATE help_desk_tickets
       SET status = COALESCE($2, status),
           admin_reply = COALESCE($3, admin_reply),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [req.params.id, status ?? null, adminReply ?? null]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }
    return res.json({ success: true, ticket: result.rows[0] });
  } catch (err: any) {
    console.error('PATCH /api/help-desk/admin/tickets/:id error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update ticket.' });
  }
});
