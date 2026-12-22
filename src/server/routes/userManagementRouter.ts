import { Router, Request, Response } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import { getServerPlanDisplayName, normalizeServerPlanTier } from '../utils/entitlements';

export const userManagementRouter = Router();

let schemaEnsured = false;

export async function ensureUserManagementSchema(): Promise<void> {
  if (schemaEnsured || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY,
      unique_user_code TEXT UNIQUE,
      full_name TEXT NOT NULL,
      avatar_url TEXT DEFAULT '',
      mobile_number TEXT DEFAULT '',
      email TEXT NOT NULL,
      date_of_birth DATE,
      gender TEXT DEFAULT '',
      address_street TEXT DEFAULT '',
      address_city TEXT DEFAULT '',
      address_state TEXT DEFAULT '',
      address_pincode TEXT DEFAULT '',
      account_status TEXT NOT NULL DEFAULT 'Active',
      registration_platform TEXT NOT NULL DEFAULT 'Web App',
      verification_status TEXT NOT NULL DEFAULT 'Verified',
      registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS aspirant_exam_profiles (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      target_exam TEXT NOT NULL DEFAULT 'UPSC CSE',
      target_attempt_year INTEGER NOT NULL DEFAULT 2027,
      total_prelims_attempts INTEGER NOT NULL DEFAULT 0,
      prelims_cleared INTEGER NOT NULL DEFAULT 0,
      total_mains_attempts INTEGER NOT NULL DEFAULT 0,
      interview_attempts INTEGER NOT NULL DEFAULT 0,
      optional_subject TEXT DEFAULT 'PSIR',
      preferred_service TEXT DEFAULT 'IAS',
      preparation_stage TEXT DEFAULT 'Foundation',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS education_details (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      highest_qualification TEXT DEFAULT 'Graduate',
      degree TEXT DEFAULT '',
      specialization TEXT DEFAULT '',
      institution TEXT DEFAULT '',
      graduation_year INTEGER,
      additional_qualifications TEXT DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS professional_details (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      profession TEXT DEFAULT 'Full-time Aspirant',
      employment_status TEXT DEFAULT 'Student / Preparing',
      organization TEXT DEFAULT '',
      experience_years NUMERIC(4,1) NOT NULL DEFAULT 0,
      aspirant_category TEXT DEFAULT 'Full-Time Aspirant',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      plan_tier TEXT NOT NULL DEFAULT 'Free',
      plan_display_name TEXT NOT NULL DEFAULT 'Free Plan',
      status TEXT NOT NULL DEFAULT 'Active',
      billing_cycle TEXT NOT NULL DEFAULT 'Monthly',
      purchase_date DATE,
      expiry_date DATE,
      renewal_date DATE,
      payment_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
      transaction_reference TEXT DEFAULT '',
      auto_renew BOOLEAN NOT NULL DEFAULT FALSE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS subscription_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      plan_tier TEXT NOT NULL,
      plan_display_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Paid',
      amount NUMERIC(10,2) NOT NULL DEFAULT 0,
      transaction_reference TEXT DEFAULT '',
      payment_method TEXT DEFAULT 'System',
      purchase_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expiry_date DATE,
      changed_by TEXT DEFAULT 'system',
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS user_activity (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      study_plan_progress INTEGER NOT NULL DEFAULT 0,
      study_hours NUMERIC(7,1) NOT NULL DEFAULT 0,
      learning_space_completed INTEGER NOT NULL DEFAULT 0,
      video_completion_percent INTEGER NOT NULL DEFAULT 0,
      notebook_docs_count INTEGER NOT NULL DEFAULT 0,
      notes_created_count INTEGER NOT NULL DEFAULT 0,
      pyqs_attempted INTEGER NOT NULL DEFAULT 0,
      mcqs_attempted INTEGER NOT NULL DEFAULT 0,
      mock_tests_taken INTEGER NOT NULL DEFAULT 0,
      mock_avg_score NUMERIC(5,2) NOT NULL DEFAULT 0,
      habits_active INTEGER NOT NULL DEFAULT 0,
      skills_active INTEGER NOT NULL DEFAULT 0,
      journal_entries_count INTEGER NOT NULL DEFAULT 0,
      last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS user_devices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      platform TEXT NOT NULL DEFAULT 'Web Browser',
      device_name TEXT DEFAULT 'Desktop',
      browser_or_os TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      is_current BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS admin_notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      note_type TEXT NOT NULL DEFAULT 'remark',
      content TEXT NOT NULL,
      author_admin TEXT NOT NULL DEFAULT 'Admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id TEXT PRIMARY KEY,
      target_user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      admin_actor TEXT NOT NULL DEFAULT 'Admin',
      admin_role TEXT NOT NULL DEFAULT 'Super Admin',
      action TEXT NOT NULL,
      details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaEnsured = true;
}

function makeUserCode(userId: string): string {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase();
  return `NTR-${clean || '100001'}`;
}

export async function syncUserRegistrationToProfile(input: {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  plan?: string;
  targetYear?: number;
  optionalSubject?: string;
  platform?: string;
  registrationCode?: string;
  state?: string;
  attemptTarget?: string;
}): Promise<void> {
  if (!isPostgresEnabled()) return;
  try {
    await ensureUserManagementSchema();
    const p = getPool();
    const tier = normalizeServerPlanTier(input.plan || 'Free');
    const displayName = getServerPlanDisplayName(tier);
    const code = input.registrationCode || makeUserCode(input.id);

    await p.query(
      `INSERT INTO profiles (user_id, unique_user_code, full_name, avatar_url, mobile_number, email, address_state, registration_platform, registered_at, last_login_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         unique_user_code = COALESCE(NULLIF(profiles.unique_user_code, ''), EXCLUDED.unique_user_code),
         full_name = CASE WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name ELSE profiles.full_name END,
         avatar_url = CASE WHEN EXCLUDED.avatar_url <> '' THEN EXCLUDED.avatar_url ELSE profiles.avatar_url END,
         email = CASE WHEN EXCLUDED.email <> '' THEN EXCLUDED.email ELSE profiles.email END,
         mobile_number = CASE WHEN EXCLUDED.mobile_number <> '' THEN EXCLUDED.mobile_number ELSE profiles.mobile_number END,
         address_state = CASE WHEN EXCLUDED.address_state <> '' THEN EXCLUDED.address_state ELSE profiles.address_state END,
         last_login_at = NOW(),
         updated_at = NOW()`,
      [
        input.id,
        code,
        input.name || 'Aspirant',
        input.avatarUrl || '',
        input.phone || '',
        input.email,
        input.state || '',
        input.platform || 'Web App',
      ]
    );

    await p.query(
      `INSERT INTO aspirant_exam_profiles (user_id, target_attempt_year, optional_subject)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET
         target_attempt_year = EXCLUDED.target_attempt_year,
         optional_subject = CASE WHEN EXCLUDED.optional_subject <> '' THEN EXCLUDED.optional_subject ELSE aspirant_exam_profiles.optional_subject END,
         updated_at = NOW()`,
      [input.id, Number(input.targetYear || 2027), input.optionalSubject || 'Geography Optional']
    );

    await p.query(
      `INSERT INTO education_details (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [input.id]
    );

    await p.query(
      `INSERT INTO professional_details (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [input.id]
    );

    await p.query(
      `INSERT INTO subscriptions (user_id, plan_tier, plan_display_name, status, purchase_date)
       VALUES ($1, $2, $3, 'Active', CURRENT_DATE) ON CONFLICT (user_id) DO NOTHING`,
      [input.id, tier, displayName]
    );

    await p.query(
      `INSERT INTO user_activity (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [input.id]
    );

    await p.query(
      `INSERT INTO user_devices (id, user_id, platform, device_name)
       VALUES ($1, $2, $3, 'Primary Session') ON CONFLICT (id) DO NOTHING`,
      [`dev-${input.id}`, input.id, input.platform || 'Web App']
    );
  } catch (err) {
    console.error('Failed to sync registration to normalized profile:', err);
  }
}

async function backfillExistingAspirants(): Promise<void> {
  if (!isPostgresEnabled()) return;
  const p = getPool();
  const res = await p.query(
    `SELECT a.id, a.name, a.email, a.phone, a.avatar_url, a.plan, a.account_status, a.target_year, a.optional_subject, a.created_at, a.last_login_at
     FROM aspirants a
     LEFT JOIN profiles pr ON pr.user_id = a.id
     WHERE pr.user_id IS NULL
     LIMIT 200`
  );
  for (const r of res.rows) {
    await syncUserRegistrationToProfile({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      avatarUrl: r.avatar_url,
      plan: r.plan || 'Free',
      targetYear: r.target_year || 2027,
      optionalSubject: r.optional_subject || 'PSIR',
    });
  }
}

function getAdminActor(req: Request): { actor: string; role: string } {
  const role = String(req.headers['x-admin-role'] || 'Super Admin');
  const actor = String(req.headers['x-admin-actor'] || 'Administrator');
  return { actor, role };
}

async function writeAuditLog(
  targetUserId: string,
  req: Request,
  action: string,
  details: Record<string, any>
): Promise<void> {
  if (!isPostgresEnabled()) return;
  const { actor, role } = getAdminActor(req);
  await getPool().query(
    `INSERT INTO admin_audit_logs (id, target_user_id, admin_actor, admin_role, action, details_json)
     VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
    [`aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, targetUserId, actor, role, action, JSON.stringify(details)]
  );
}

// GET /api/user-management/users
userManagementRouter.get('/users', async (req: Request, res: Response) => {
  try {
    const {
      tab = 'all',
      search = '',
      status = 'all',
      profession = 'all',
      targetYear = 'all',
      sortBy = 'registered_at',
      sortDir = 'desc',
      page = '1',
      limit = '20',
      regRange = 'monthly',
    } = req.query as Record<string, string>;

    if (!isPostgresEnabled()) {
      const allLocal = (db.get().aspirants || []).map((a: any) => {
        const tier = normalizeServerPlanTier(a.membership?.plan || 'Free');
        return {
          userId: a.id,
          uniqueUserCode: a.registrationCode || a.uniqueUserCode || makeUserCode(a.id),
          fullName: a.name || 'Aspirant',
          avatarUrl: a.avatarUrl || '',
          mobileNumber: a.phone || '',
          email: a.email || '',
          age: null,
          targetAttemptYear: Number(a.upscCseDetails?.targetYear || a.upscCseDetails?.yearOfAppearing || 2027),
          optionalSubject: a.upscCseDetails?.optionalSubject || 'Geography Optional',
          profession: a.professional?.profession || 'Full-time Aspirant',
          planTier: tier,
          planDisplayName: getServerPlanDisplayName(tier),
          subscriptionStatus: a.membership?.status || 'Active',
          accountStatus: a.adminControls?.accountStatus || 'Active',
          registeredAt: a.enrolledDate || new Date().toISOString(),
          lastLoginAt: a.updatedAt || a.enrolledDate || new Date().toISOString(),
        };
      });

      let filtered = [...allLocal];
      if (tab !== 'all') filtered = filtered.filter((u) => u.planTier === tab);
      if (status !== 'all') filtered = filtered.filter((u) => u.accountStatus === status);
      if (targetYear !== 'all') filtered = filtered.filter((u) => String(u.targetAttemptYear) === String(targetYear));
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        filtered = filtered.filter(
          (u) =>
            u.fullName.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.mobileNumber.toLowerCase().includes(q) ||
            u.uniqueUserCode.toLowerCase().includes(q) ||
            u.userId.toLowerCase().includes(q)
        );
      }

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(5, parseInt(limit, 10) || 20));
      const paged = filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum);

      return res.json({
        success: true,
        source: 'local-fallback',
        summary: {
          totalRegistered: allLocal.length,
          activeSubscribers: allLocal.filter((u) => u.planTier !== 'Free').length,
          freePlanUsers: allLocal.filter((u) => u.planTier === 'Free').length,
          newRegistrations: allLocal.length,
          tabCounts: {
            all: allLocal.length,
            Free: allLocal.filter((u) => u.planTier === 'Free').length,
            Basic: allLocal.filter((u) => u.planTier === 'Basic').length,
            Pro: allLocal.filter((u) => u.planTier === 'Pro').length,
            Premium: allLocal.filter((u) => u.planTier === 'Premium').length,
          },
        },
        users: paged,
        total: filtered.length,
        page: pageNum,
        limit: limitNum,
      });
    }

    await ensureUserManagementSchema();
    await backfillExistingAspirants();
    const p = getPool();

    const intervalSql =
      regRange === 'daily'
        ? "NOW() - INTERVAL '1 day'"
        : regRange === 'weekly'
        ? "NOW() - INTERVAL '7 days'"
        : "NOW() - INTERVAL '30 days'";

    const [countsRes, usersRes] = await Promise.all([
      p.query(`
        SELECT
          COUNT(*)::int AS total_registered,
          COUNT(*) FILTER (WHERE s.plan_tier <> 'Free' AND s.status = 'Active')::int AS active_subscribers,
          COUNT(*) FILTER (WHERE s.plan_tier = 'Free')::int AS free_plan_users,
          COUNT(*) FILTER (WHERE pr.registered_at >= ${intervalSql})::int AS new_registrations,
          COUNT(*) FILTER (WHERE s.plan_tier = 'Basic')::int AS basic_count,
          COUNT(*) FILTER (WHERE s.plan_tier = 'Pro')::int AS pro_count,
          COUNT(*) FILTER (WHERE s.plan_tier = 'Premium')::int AS premium_count
        FROM profiles pr
        LEFT JOIN subscriptions s ON s.user_id = pr.user_id
      `),
      p.query(`
        SELECT
          pr.user_id,
          pr.unique_user_code,
          pr.full_name,
          pr.avatar_url,
          pr.mobile_number,
          pr.email,
          pr.date_of_birth,
          pr.account_status,
          pr.registered_at,
          pr.last_login_at,
          ep.target_attempt_year,
          pf.profession,
          COALESCE(s.plan_tier, 'Free') AS plan_tier,
          COALESCE(s.plan_display_name, 'Free Plan') AS plan_display_name,
          COALESCE(s.status, 'Active') AS subscription_status
        FROM profiles pr
        LEFT JOIN aspirant_exam_profiles ep ON ep.user_id = pr.user_id
        LEFT JOIN professional_details pf ON pf.user_id = pr.user_id
        LEFT JOIN subscriptions s ON s.user_id = pr.user_id
        ORDER BY pr.registered_at DESC
      `),
    ]);

    const c = countsRes.rows[0] || {};
    let rows = usersRes.rows.map((r) => {
      let age: number | null = null;
      if (r.date_of_birth) {
        const dob = new Date(r.date_of_birth);
        const diff = Date.now() - dob.getTime();
        age = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
      }
      return {
        userId: r.user_id,
        uniqueUserCode: r.unique_user_code || makeUserCode(r.user_id),
        fullName: r.full_name,
        avatarUrl: r.avatar_url || '',
        mobileNumber: r.mobile_number || '',
        email: r.email || '',
        age,
        targetAttemptYear: Number(r.target_attempt_year || 2027),
        profession: r.profession || 'Full-time Aspirant',
        planTier: normalizeServerPlanTier(r.plan_tier),
        planDisplayName: r.plan_display_name || getServerPlanDisplayName(normalizeServerPlanTier(r.plan_tier)),
        subscriptionStatus: r.subscription_status || 'Active',
        accountStatus: r.account_status || 'Active',
        registeredAt: r.registered_at ? new Date(r.registered_at).toISOString() : new Date().toISOString(),
        lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : new Date().toISOString(),
      };
    });

    // Dynamic subscription tab filtering from the same master records
    if (tab !== 'all') {
      rows = rows.filter((u) => u.planTier === tab);
    }
    if (status !== 'all') {
      rows = rows.filter((u) => u.accountStatus === status);
    }
    if (profession !== 'all') {
      rows = rows.filter((u) => u.profession.toLowerCase() === profession.toLowerCase());
    }
    if (targetYear !== 'all') {
      rows = rows.filter((u) => String(u.targetAttemptYear) === String(targetYear));
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      rows = rows.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.mobileNumber.toLowerCase().includes(q) ||
          u.uniqueUserCode.toLowerCase().includes(q) ||
          u.userId.toLowerCase().includes(q)
      );
    }

    // Sorting
    const dir = sortDir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      if (sortBy === 'full_name') return a.fullName.localeCompare(b.fullName) * dir;
      if (sortBy === 'plan_tier') return a.planTier.localeCompare(b.planTier) * dir;
      if (sortBy === 'last_login_at')
        return (new Date(a.lastLoginAt).getTime() - new Date(b.lastLoginAt).getTime()) * dir;
      return (new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime()) * dir;
    });

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(5, parseInt(limit, 10) || 20));
    const total = rows.length;
    const paged = rows.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return res.json({
      success: true,
      source: 'supabase-postgres',
      summary: {
        totalRegistered: Number(c.total_registered || 0),
        activeSubscribers: Number(c.active_subscribers || 0),
        freePlanUsers: Number(c.free_plan_users || 0),
        newRegistrations: Number(c.new_registrations || 0),
        tabCounts: {
          all: Number(c.total_registered || 0),
          Free: Number(c.free_plan_users || 0),
          Basic: Number(c.basic_count || 0),
          Pro: Number(c.pro_count || 0),
          Premium: Number(c.premium_count || 0),
        },
      },
      users: paged,
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err: any) {
    console.error('User management list error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load users' });
  }
});

// GET /api/user-management/users/:userId
userManagementRouter.get('/users/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    if (!isPostgresEnabled()) {
      const found: any = (db.get().aspirants || []).find((a: any) => a.id === userId);
      if (!found) {
        return res.status(404).json({ success: false, message: 'User profile not found.' });
      }
      const tier = normalizeServerPlanTier(found.membership?.plan || 'Free');
      const details = found.upscCseDetails || {};
      return res.json({
        success: true,
        data: {
          profile: {
            userId: found.id,
            uniqueUserCode: found.registrationCode || found.uniqueUserCode || makeUserCode(found.id),
            fullName: found.name || 'Aspirant',
            avatarUrl: found.avatarUrl || '',
            mobileNumber: found.phone || '',
            email: found.email || '',
            dateOfBirth: found.dateOfBirth || '',
            gender: found.gender || '',
            addressStreet: found.addressStreet || '',
            addressCity: found.addressCity || '',
            addressState: details.state || found.addressState || '',
            addressPincode: found.addressPincode || '',
            accountStatus: found.adminControls?.accountStatus || 'Active',
            registrationPlatform: found.platform || 'Web App',
            verificationStatus: 'Verified',
            registeredAt: found.enrolledDate || new Date().toISOString(),
            lastLoginAt: found.updatedAt || found.enrolledDate || new Date().toISOString(),
          },
          examProfile: {
            targetExam: details.examTarget || 'UPSC CSE',
            targetAttemptYear: Number(details.targetYear || details.yearOfAppearing || 2027),
            totalPrelimsAttempts: Number(details.totalPrelimsAttempts || 0),
            prelimsCleared: Number(details.prelimsCleared || 0),
            totalMainsAttempts: Number(details.totalMainsAttempts || 0),
            interviewAttempts: Number(details.interviewAttempts || 0),
            optionalSubject: details.optionalSubject || 'Geography Optional',
            preferredService: details.preferredService || 'IAS',
            preparationStage: details.attemptTarget || 'Foundation',
          },
          education: {
            highestQualification: found.education?.highestQualification || 'Graduate',
            degree: found.education?.degree || '',
            specialization: found.education?.specialization || '',
            institution: found.education?.institution || '',
            graduationYear: found.education?.graduationYear || null,
            additionalQualifications: found.education?.additionalQualifications || '',
          },
          professional: {
            profession: found.professional?.profession || 'Full-time Aspirant',
            employmentStatus: found.professional?.employmentStatus || 'Student / Preparing',
            organization: found.professional?.organization || '',
            experienceYears: Number(found.professional?.experienceYears || 0),
            aspirantCategory: details.category || found.professional?.aspirantCategory || 'General',
          },
          subscription: {
            planTier: tier,
            planDisplayName: getServerPlanDisplayName(tier),
            status: found.membership?.status || 'Active',
            billingCycle: found.membership?.billingCycle || 'Monthly',
            purchaseDate: found.enrolledDate || '',
            expiryDate: found.membership?.expiryDate || '',
            renewalDate: found.membership?.expiryDate || '',
            paymentAmount: 0,
            transactionReference: '',
            autoRenew: Boolean(found.membership?.autoSubscription),
          },
          subscriptionHistory: Array.isArray(found.subscriptionHistory) ? found.subscriptionHistory : [],
          activity: {
            studyPlanProgress: Number(found.studyProgress?.overallSyllabusPercent || 0),
            studyHours: Number(found.studyProgress?.totalHoursLogged || 0),
            learningSpaceCompleted: 0,
            videoCompletionPercent: 0,
            notebookDocsCount: 0,
            notesCreatedCount: 0,
            pyqsAttempted: 0,
            mcqsAttempted: 0,
            mockTestsTaken: 0,
            mockAvgScore: 0,
            habitsActive: 0,
            skillsActive: 0,
            journalEntriesCount: 0,
            lastActiveAt: found.updatedAt || found.enrolledDate || '',
          },
          devices: [],
          adminNotes: found.adminNotes || [],
          auditLogs: [],
        },
      });
    }
    await ensureUserManagementSchema();
    const p = getPool();

    const [
      profRes,
      examRes,
      eduRes,
      proRes,
      subRes,
      histRes,
      actRes,
      devRes,
      notesRes,
      auditRes,
      nbCountRes,
      habCountRes,
      skCountRes,
      jrCountRes,
    ] = await Promise.all([
      p.query('SELECT * FROM profiles WHERE user_id = $1', [userId]),
      p.query('SELECT * FROM aspirant_exam_profiles WHERE user_id = $1', [userId]),
      p.query('SELECT * FROM education_details WHERE user_id = $1', [userId]),
      p.query('SELECT * FROM professional_details WHERE user_id = $1', [userId]),
      p.query('SELECT * FROM subscriptions WHERE user_id = $1', [userId]),
      p.query('SELECT * FROM subscription_history WHERE user_id = $1 ORDER BY created_at DESC', [userId]),
      p.query('SELECT * FROM user_activity WHERE user_id = $1', [userId]),
      p.query('SELECT * FROM user_devices WHERE user_id = $1 ORDER BY last_login_at DESC', [userId]),
      p.query('SELECT * FROM admin_notes WHERE user_id = $1 ORDER BY created_at DESC', [userId]),
      p.query('SELECT * FROM admin_audit_logs WHERE target_user_id = $1 ORDER BY created_at DESC LIMIT 50', [userId]),
      p.query('SELECT COUNT(*)::int AS cnt FROM notebook_documents WHERE user_id = $1 AND is_deleted = FALSE', [userId]).catch(() => ({ rows: [{ cnt: 0 }] })),
      p.query('SELECT COUNT(*)::int AS cnt FROM habits WHERE user_id = $1 AND is_deleted = FALSE', [userId]).catch(() => ({ rows: [{ cnt: 0 }] })),
      p.query('SELECT COUNT(*)::int AS cnt FROM skills WHERE user_id = $1 AND is_deleted = FALSE', [userId]).catch(() => ({ rows: [{ cnt: 0 }] })),
      p.query('SELECT COUNT(*)::int AS cnt FROM journal_entries WHERE owner_id = $1 AND is_deleted = FALSE', [userId]).catch(() => ({ rows: [{ cnt: 0 }] })),
    ]);

    if (profRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const pr = profRes.rows[0];
    const ex = examRes.rows[0] || {};
    const ed = eduRes.rows[0] || {};
    const pf = proRes.rows[0] || {};
    const sb = subRes.rows[0] || {};
    const ac = actRes.rows[0] || {};

    return res.json({
      success: true,
      data: {
        profile: {
          userId: pr.user_id,
          uniqueUserCode: pr.unique_user_code,
          fullName: pr.full_name,
          avatarUrl: pr.avatar_url || '',
          mobileNumber: pr.mobile_number || '',
          email: pr.email || '',
          dateOfBirth: pr.date_of_birth ? new Date(pr.date_of_birth).toISOString().split('T')[0] : '',
          gender: pr.gender || '',
          addressStreet: pr.address_street || '',
          addressCity: pr.address_city || '',
          addressState: pr.address_state || '',
          addressPincode: pr.address_pincode || '',
          accountStatus: pr.account_status || 'Active',
          registrationPlatform: pr.registration_platform || 'Web App',
          verificationStatus: pr.verification_status || 'Verified',
          registeredAt: pr.registered_at ? new Date(pr.registered_at).toISOString() : '',
          lastLoginAt: pr.last_login_at ? new Date(pr.last_login_at).toISOString() : '',
        },
        examProfile: {
          targetExam: ex.target_exam || 'UPSC CSE',
          targetAttemptYear: Number(ex.target_attempt_year || 2027),
          totalPrelimsAttempts: Number(ex.total_prelims_attempts || 0),
          prelimsCleared: Number(ex.prelims_cleared || 0),
          totalMainsAttempts: Number(ex.total_mains_attempts || 0),
          interviewAttempts: Number(ex.interview_attempts || 0),
          optionalSubject: ex.optional_subject || 'PSIR',
          preferredService: ex.preferred_service || 'IAS',
          preparationStage: ex.preparation_stage || 'Foundation',
        },
        education: {
          highestQualification: ed.highest_qualification || 'Graduate',
          degree: ed.degree || '',
          specialization: ed.specialization || '',
          institution: ed.institution || '',
          graduationYear: ed.graduation_year || null,
          additionalQualifications: ed.additional_qualifications || '',
        },
        professional: {
          profession: pf.profession || 'Full-time Aspirant',
          employmentStatus: pf.employment_status || 'Student / Preparing',
          organization: pf.organization || '',
          experienceYears: Number(pf.experience_years || 0),
          aspirantCategory: pf.aspirant_category || 'Full-Time Aspirant',
        },
        subscription: {
          planTier: normalizeServerPlanTier(sb.plan_tier || 'Free'),
          planDisplayName: sb.plan_display_name || 'Free Plan',
          status: sb.status || 'Active',
          billingCycle: sb.billing_cycle || 'Monthly',
          purchaseDate: sb.purchase_date ? new Date(sb.purchase_date).toISOString().split('T')[0] : '',
          expiryDate: sb.expiry_date ? new Date(sb.expiry_date).toISOString().split('T')[0] : '',
          renewalDate: sb.renewal_date ? new Date(sb.renewal_date).toISOString().split('T')[0] : '',
          paymentAmount: Number(sb.payment_amount || 0),
          transactionReference: sb.transaction_reference || '',
          autoRenew: Boolean(sb.auto_renew),
        },
        subscriptionHistory: histRes.rows.map((h) => ({
          id: h.id,
          planTier: h.plan_tier,
          planDisplayName: h.plan_display_name,
          status: h.status,
          amount: Number(h.amount || 0),
          transactionReference: h.transaction_reference || '',
          paymentMethod: h.payment_method || '',
          purchaseDate: h.purchase_date ? new Date(h.purchase_date).toISOString() : '',
          expiryDate: h.expiry_date ? new Date(h.expiry_date).toISOString().split('T')[0] : '',
          changedBy: h.changed_by || '',
          notes: h.notes || '',
        })),
        activity: {
          studyPlanProgress: Number(ac.study_plan_progress || 0),
          studyHours: Number(ac.study_hours || 0),
          learningSpaceCompleted: Number(ac.learning_space_completed || 0),
          videoCompletionPercent: Number(ac.video_completion_percent || 0),
          notebookDocsCount: Math.max(Number(ac.notebook_docs_count || 0), Number(nbCountRes.rows[0]?.cnt || 0)),
          notesCreatedCount: Number(ac.notes_created_count || 0),
          pyqsAttempted: Number(ac.pyqs_attempted || 0),
          mcqsAttempted: Number(ac.mcqs_attempted || 0),
          mockTestsTaken: Number(ac.mock_tests_taken || 0),
          mockAvgScore: Number(ac.mock_avg_score || 0),
          habitsActive: Math.max(Number(ac.habits_active || 0), Number(habCountRes.rows[0]?.cnt || 0)),
          skillsActive: Math.max(Number(ac.skills_active || 0), Number(skCountRes.rows[0]?.cnt || 0)),
          journalEntriesCount: Math.max(Number(ac.journal_entries_count || 0), Number(jrCountRes.rows[0]?.cnt || 0)),
          lastActiveAt: ac.last_active_at ? new Date(ac.last_active_at).toISOString() : '',
        },
        devices: devRes.rows.map((d) => ({
          id: d.id,
          platform: d.platform,
          deviceName: d.device_name,
          browserOrOs: d.browser_or_os,
          ipAddress: d.ip_address,
          lastLoginAt: d.last_login_at ? new Date(d.last_login_at).toISOString() : '',
          isCurrent: Boolean(d.is_current),
        })),
        adminNotes: notesRes.rows.map((n) => ({
          id: n.id,
          noteType: n.note_type,
          content: n.content,
          authorAdmin: n.author_admin,
          createdAt: n.created_at ? new Date(n.created_at).toISOString() : '',
        })),
        auditLogs: auditRes.rows.map((a) => ({
          id: a.id,
          adminActor: a.admin_actor,
          adminRole: a.admin_role,
          action: a.action,
          details: a.details_json || {},
          createdAt: a.created_at ? new Date(a.created_at).toISOString() : '',
        })),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to fetch user dossier' });
  }
});

// PATCH /api/user-management/users/:userId (edit permitted profile/exam/education/professional info)
userManagementRouter.patch('/users/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { profile, examProfile, education, professional } = req.body || {};
    if (!isPostgresEnabled()) {
      db.update((draft) => {
        const idx = (draft.aspirants || []).findIndex((a: any) => a.id === userId);
        if (idx === -1) return;
        const cur: any = draft.aspirants[idx];
        draft.aspirants[idx] = {
          ...cur,
          ...(profile?.fullName ? { name: profile.fullName } : {}),
          ...(profile?.mobileNumber !== undefined ? { phone: profile.mobileNumber } : {}),
          ...(profile?.dateOfBirth !== undefined ? { dateOfBirth: profile.dateOfBirth } : {}),
          ...(profile?.gender !== undefined ? { gender: profile.gender } : {}),
          ...(profile?.addressStreet !== undefined ? { addressStreet: profile.addressStreet } : {}),
          ...(profile?.addressCity !== undefined ? { addressCity: profile.addressCity } : {}),
          ...(profile?.addressState !== undefined ? { addressState: profile.addressState } : {}),
          ...(profile?.addressPincode !== undefined ? { addressPincode: profile.addressPincode } : {}),
          upscCseDetails: {
            ...(cur.upscCseDetails || {}),
            ...(examProfile?.targetExam ? { examTarget: examProfile.targetExam } : {}),
            ...(examProfile?.targetAttemptYear
              ? {
                  targetYear: Number(examProfile.targetAttemptYear),
                  yearOfAppearing: Number(examProfile.targetAttemptYear),
                }
              : {}),
            ...(examProfile?.totalPrelimsAttempts !== undefined
              ? { totalPrelimsAttempts: Number(examProfile.totalPrelimsAttempts) }
              : {}),
            ...(examProfile?.prelimsCleared !== undefined
              ? { prelimsCleared: Number(examProfile.prelimsCleared) }
              : {}),
            ...(examProfile?.totalMainsAttempts !== undefined
              ? { totalMainsAttempts: Number(examProfile.totalMainsAttempts) }
              : {}),
            ...(examProfile?.interviewAttempts !== undefined
              ? { interviewAttempts: Number(examProfile.interviewAttempts) }
              : {}),
            ...(examProfile?.optionalSubject ? { optionalSubject: examProfile.optionalSubject } : {}),
            ...(examProfile?.preferredService ? { preferredService: examProfile.preferredService } : {}),
            ...(examProfile?.preparationStage ? { attemptTarget: examProfile.preparationStage } : {}),
            ...(profile?.addressState !== undefined ? { state: profile.addressState } : {}),
          },
          ...(education ? { education: { ...(cur.education || {}), ...education } } : {}),
          ...(professional ? { professional: { ...(cur.professional || {}), ...professional } } : {}),
          updatedAt: new Date().toISOString(),
        };
      });
      return res.json({ success: true });
    }
    await ensureUserManagementSchema();
    const p = getPool();

    if (profile) {
      await p.query(
        `UPDATE profiles SET
          full_name = COALESCE($2, full_name),
          mobile_number = COALESCE($3, mobile_number),
          date_of_birth = COALESCE($4, date_of_birth),
          gender = COALESCE($5, gender),
          address_street = COALESCE($6, address_street),
          address_city = COALESCE($7, address_city),
          address_state = COALESCE($8, address_state),
          address_pincode = COALESCE($9, address_pincode),
          updated_at = NOW()
         WHERE user_id = $1`,
        [
          userId,
          profile.fullName || null,
          profile.mobileNumber !== undefined ? profile.mobileNumber : null,
          profile.dateOfBirth || null,
          profile.gender !== undefined ? profile.gender : null,
          profile.addressStreet !== undefined ? profile.addressStreet : null,
          profile.addressCity !== undefined ? profile.addressCity : null,
          profile.addressState !== undefined ? profile.addressState : null,
          profile.addressPincode !== undefined ? profile.addressPincode : null,
        ]
      );
      if (profile.fullName) {
        await p.query('UPDATE aspirants SET name = $2, updated_at = NOW() WHERE id = $1', [userId, profile.fullName]);
      }
    }

    if (examProfile) {
      await p.query(
        `UPDATE aspirant_exam_profiles SET
          target_exam = COALESCE($2, target_exam),
          target_attempt_year = COALESCE($3, target_attempt_year),
          total_prelims_attempts = COALESCE($4, total_prelims_attempts),
          prelims_cleared = COALESCE($5, prelims_cleared),
          total_mains_attempts = COALESCE($6, total_mains_attempts),
          interview_attempts = COALESCE($7, interview_attempts),
          optional_subject = COALESCE($8, optional_subject),
          preferred_service = COALESCE($9, preferred_service),
          preparation_stage = COALESCE($10, preparation_stage),
          updated_at = NOW()
         WHERE user_id = $1`,
        [
          userId,
          examProfile.targetExam || null,
          examProfile.targetAttemptYear || null,
          examProfile.totalPrelimsAttempts ?? null,
          examProfile.prelimsCleared ?? null,
          examProfile.totalMainsAttempts ?? null,
          examProfile.interviewAttempts ?? null,
          examProfile.optionalSubject || null,
          examProfile.preferredService || null,
          examProfile.preparationStage || null,
        ]
      );
    }

    if (education) {
      await p.query(
        `UPDATE education_details SET
          highest_qualification = COALESCE($2, highest_qualification),
          degree = COALESCE($3, degree),
          specialization = COALESCE($4, specialization),
          institution = COALESCE($5, institution),
          graduation_year = COALESCE($6, graduation_year),
          additional_qualifications = COALESCE($7, additional_qualifications),
          updated_at = NOW()
         WHERE user_id = $1`,
        [
          userId,
          education.highestQualification || null,
          education.degree !== undefined ? education.degree : null,
          education.specialization !== undefined ? education.specialization : null,
          education.institution !== undefined ? education.institution : null,
          education.graduationYear || null,
          education.additionalQualifications !== undefined ? education.additionalQualifications : null,
        ]
      );
    }

    if (professional) {
      await p.query(
        `UPDATE professional_details SET
          profession = COALESCE($2, profession),
          employment_status = COALESCE($3, employment_status),
          organization = COALESCE($4, organization),
          experience_years = COALESCE($5, experience_years),
          aspirant_category = COALESCE($6, aspirant_category),
          updated_at = NOW()
         WHERE user_id = $1`,
        [
          userId,
          professional.profession || null,
          professional.employmentStatus || null,
          professional.organization !== undefined ? professional.organization : null,
          professional.experienceYears ?? null,
          professional.aspirantCategory || null,
        ]
      );
    }

    await writeAuditLog(userId, req, 'UPDATED_USER_PROFILE', { sections: Object.keys(req.body || {}) });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update user' });
  }
});

// PATCH /api/user-management/users/:userId/subscription (syncs with entitlements & aspirants)
userManagementRouter.patch('/users/:userId/subscription', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    if (!isPostgresEnabled()) {
      const { planTier, status, billingCycle, expiryDate, extendDays, paymentAmount, transactionReference, notes } = req.body || {};
      const tier = normalizeServerPlanTier(planTier || 'Free');
      const displayName = getServerPlanDisplayName(tier);
      db.update((draft) => {
        const idx = (draft.aspirants || []).findIndex((a: any) => a.id === userId);
        if (idx === -1) return;
        const cur: any = draft.aspirants[idx];
        const curExpiry = cur.membership?.expiryDate || null;
        let nextExpiry: string | null = expiryDate || curExpiry;
        if (extendDays && Number(extendDays) > 0) {
          const base = nextExpiry ? new Date(nextExpiry) : new Date();
          base.setDate(base.getDate() + Number(extendDays));
          nextExpiry = base.toISOString().split('T')[0];
        }
        const history = Array.isArray(cur.subscriptionHistory) ? cur.subscriptionHistory : [];
        history.unshift({
          id: `sh-${Date.now()}`,
          planTier: tier,
          planDisplayName: displayName,
          status: status || 'Active',
          amount: Number(paymentAmount ?? 0),
          transactionReference: transactionReference || `ADM-${Date.now()}`,
          paymentMethod: 'Admin Portal',
          purchaseDate: new Date().toISOString(),
          expiryDate: nextExpiry || '',
          changedBy: 'admin',
          notes: notes || (extendDays ? `Extended by ${extendDays} days` : `Plan changed to ${displayName}`),
        });
        draft.aspirants[idx] = {
          ...cur,
          plan: tier,
          membership: {
            ...(cur.membership || {}),
            plan: tier,
            status: status || 'Active',
            billingCycle: billingCycle || cur.membership?.billingCycle || 'Monthly',
            expiryDate: nextExpiry || '',
          },
          subscriptionHistory: history,
          updatedAt: new Date().toISOString(),
        };
      });
      return res.json({ success: true });
    }
    await ensureUserManagementSchema();
    const p = getPool();
    const { planTier, status, billingCycle, expiryDate, extendDays, paymentAmount, transactionReference, notes } = req.body || {};

    const tier = normalizeServerPlanTier(planTier || 'Free');
    const displayName = getServerPlanDisplayName(tier);

    const curSub = await p.query('SELECT * FROM subscriptions WHERE user_id = $1', [userId]);
    let nextExpiry: string | null = expiryDate || (curSub.rows[0]?.expiry_date ? new Date(curSub.rows[0].expiry_date).toISOString().split('T')[0] : null);
    if (extendDays && Number(extendDays) > 0) {
      const base = nextExpiry ? new Date(nextExpiry) : new Date();
      base.setDate(base.getDate() + Number(extendDays));
      nextExpiry = base.toISOString().split('T')[0];
    }

    await p.query(
      `INSERT INTO subscriptions (user_id, plan_tier, plan_display_name, status, billing_cycle, purchase_date, expiry_date, renewal_date, payment_amount, transaction_reference, updated_at)
       VALUES ($1,$2,$3,$4,$5,CURRENT_DATE,$6,$6,$7,$8,NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         plan_tier = EXCLUDED.plan_tier,
         plan_display_name = EXCLUDED.plan_display_name,
         status = EXCLUDED.status,
         billing_cycle = EXCLUDED.billing_cycle,
         expiry_date = EXCLUDED.expiry_date,
         renewal_date = EXCLUDED.renewal_date,
         payment_amount = EXCLUDED.payment_amount,
         transaction_reference = CASE WHEN EXCLUDED.transaction_reference <> '' THEN EXCLUDED.transaction_reference ELSE subscriptions.transaction_reference END,
         updated_at = NOW()`,
      [
        userId,
        tier,
        displayName,
        status || 'Active',
        billingCycle || 'Monthly',
        nextExpiry,
        Number(paymentAmount ?? (tier === 'Premium' ? 499 : tier === 'Pro' ? 249 : tier === 'Basic' ? 99 : 0)),
        transactionReference || '',
      ]
    );

    // Synchronize with aspirants table used by entitlements & studentAuthRouter (/api/student/me)
    await p.query(
      `UPDATE aspirants SET
        plan = $2,
        membership_status = $3,
        profile_json = jsonb_set(
          jsonb_set(COALESCE(profile_json, '{}'::jsonb), '{membership,plan}', to_jsonb($2::text), true),
          '{membership,status}', to_jsonb($3::text), true
        ),
        updated_at = NOW()
       WHERE id = $1`,
      [userId, tier, status || 'Active']
    );

    const { actor } = getAdminActor(req);
    await p.query(
      `INSERT INTO subscription_history (id, user_id, plan_tier, plan_display_name, status, amount, transaction_reference, payment_method, expiry_date, changed_by, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'Admin Portal',$8,$9,$10)`,
      [
        `sh-${Date.now()}`,
        userId,
        tier,
        displayName,
        status || 'Active',
        Number(paymentAmount ?? 0),
        transactionReference || `ADM-${Date.now()}`,
        nextExpiry,
        actor,
        notes || (extendDays ? `Extended by ${extendDays} days` : `Plan changed to ${displayName}`),
      ]
    );

    await writeAuditLog(userId, req, 'SUBSCRIPTION_UPDATED', {
      planTier: tier,
      status: status || 'Active',
      expiryDate: nextExpiry,
      extendDays: extendDays || 0,
    });

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update subscription' });
  }
});

// PATCH /api/user-management/users/:userId/status
userManagementRouter.patch('/users/:userId/status', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { accountStatus, reason } = req.body || {};
    if (!['Active', 'Suspended', 'Under Review'].includes(accountStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid account status.' });
    }
    if (!isPostgresEnabled()) {
      db.update((draft) => {
        const idx = (draft.aspirants || []).findIndex((a: any) => a.id === userId);
        if (idx === -1) return;
        const cur: any = draft.aspirants[idx];
        draft.aspirants[idx] = {
          ...cur,
          adminControls: {
            ...(cur.adminControls || {}),
            accountStatus,
          },
          updatedAt: new Date().toISOString(),
        };
      });
      return res.json({ success: true });
    }
    await ensureUserManagementSchema();
    const p = getPool();

    await p.query('UPDATE profiles SET account_status = $2, updated_at = NOW() WHERE user_id = $1', [userId, accountStatus]);
    await p.query('UPDATE aspirants SET account_status = $2, updated_at = NOW() WHERE id = $1', [userId, accountStatus]);

    await writeAuditLog(userId, req, 'ACCOUNT_STATUS_CHANGED', { accountStatus, reason: reason || '' });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update account status' });
  }
});

// POST /api/user-management/users/:userId/notes
userManagementRouter.post('/users/:userId/notes', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { noteType = 'remark', content } = req.body || {};
    if (!content || !String(content).trim()) {
      return res.status(400).json({ success: false, message: 'Note content is required.' });
    }
    if (!isPostgresEnabled()) {
      const id = `an-${Date.now()}`;
      db.update((draft) => {
        const idx = (draft.aspirants || []).findIndex((a: any) => a.id === userId);
        if (idx === -1) return;
        const cur: any = draft.aspirants[idx];
        const existingNotes = Array.isArray(cur.adminNotes) ? cur.adminNotes : [];
        existingNotes.unshift({
          id,
          noteType: String(noteType),
          content: String(content).trim(),
          authorAdmin: 'admin',
          createdAt: new Date().toISOString(),
        });
        draft.aspirants[idx] = {
          ...cur,
          adminNotes: existingNotes,
          updatedAt: new Date().toISOString(),
        };
      });
      return res.json({ success: true, id });
    }
    await ensureUserManagementSchema();
    const { actor } = getAdminActor(req);
    const id = `an-${Date.now()}`;
    await getPool().query(
      `INSERT INTO admin_notes (id, user_id, note_type, content, author_admin) VALUES ($1,$2,$3,$4,$5)`,
      [id, userId, String(noteType), String(content).trim(), actor]
    );
    await writeAuditLog(userId, req, 'ADMIN_NOTE_ADDED', { noteType, noteId: id });
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to add note' });
  }
});

// GET /api/user-management/export
userManagementRouter.get('/export', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.status(200).send('User ID,Name,Email,Plan\n');
    }
    await ensureUserManagementSchema();
    const p = getPool();
    const tab = String(req.query.tab || 'all');
    const r = await p.query(`
      SELECT pr.unique_user_code, pr.full_name, pr.mobile_number, pr.email, pr.account_status, pr.registered_at,
             ep.target_attempt_year, pf.profession, COALESCE(s.plan_display_name, 'Free Plan') AS plan_display_name,
             COALESCE(s.plan_tier, 'Free') AS plan_tier
      FROM profiles pr
      LEFT JOIN aspirant_exam_profiles ep ON ep.user_id = pr.user_id
      LEFT JOIN professional_details pf ON pf.user_id = pr.user_id
      LEFT JOIN subscriptions s ON s.user_id = pr.user_id
      ORDER BY pr.registered_at DESC
    `);

    const filtered = tab === 'all' ? r.rows : r.rows.filter((x) => normalizeServerPlanTier(x.plan_tier) === tab);
    const header = 'Unique ID,Full Name,Mobile,Email,Target Year,Profession,Subscription,Status,Registered At';
    const lines = filtered.map((u) =>
      [
        u.unique_user_code,
        u.full_name,
        u.mobile_number,
        u.email,
        u.target_attempt_year,
        u.profession,
        u.plan_display_name,
        u.account_status,
        u.registered_at ? new Date(u.registered_at).toISOString().split('T')[0] : '',
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="notutorr_users_export.csv"');
    return res.send([header, ...lines].join('\n'));
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Export failed' });
  }
});

// POST /api/user-management/users/bulk-delete - Delete one or multiple selected users
userManagementRouter.post('/users/bulk-delete', async (req: Request, res: Response) => {
  try {
    const rawIds = Array.isArray(req.body?.userIds) ? req.body.userIds : [];
    const ids = Array.from(new Set(rawIds.map((id: any) => String(id).trim()).filter(Boolean))) as string[];
    if (ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No user IDs provided.' });
    }

    const idSet = new Set(ids);
    let removedCount = 0;
    db.update((draft) => {
      const before = (draft.aspirants || []).length;
      draft.aspirants = (draft.aspirants || []).filter((a) => !idSet.has(a.id));
      removedCount = Math.max(0, before - draft.aspirants.length);
    });

    if (isPostgresEnabled()) {
      await ensureUserManagementSchema();
      const p = getPool();
      const pgDel = await p.query('DELETE FROM profiles WHERE user_id = ANY($1::text[])', [ids]);
      await p.query('DELETE FROM aspirants WHERE id = ANY($1::text[])', [ids]);
      removedCount = Math.max(removedCount, pgDel.rowCount ?? 0);
    }

    return res.json({
      success: true,
      deletedCount: removedCount || ids.length,
      deletedIds: ids,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete users' });
  }
});

// DELETE /api/user-management/users/:userId - Delete a single user
userManagementRouter.delete('/users/:userId', async (req: Request, res: Response) => {
  try {
    const userId = String(req.params.userId || '').trim();
    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required.' });
    }

    let removed = false;
    db.update((draft) => {
      const before = (draft.aspirants || []).length;
      draft.aspirants = (draft.aspirants || []).filter((a) => a.id !== userId);
      removed = draft.aspirants.length < before;
    });

    if (isPostgresEnabled()) {
      await ensureUserManagementSchema();
      const p = getPool();
      const pgDel = await p.query('DELETE FROM profiles WHERE user_id = $1', [userId]);
      await p.query('DELETE FROM aspirants WHERE id = $1', [userId]);
      if ((pgDel.rowCount ?? 0) > 0) removed = true;
    }

    if (!removed) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, deletedId: userId });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete user' });
  }
});
