-- Promote Current Affairs Agent (agent-01-current-affairs) development status to Ready for Testing
-- Operational status stays Inactive until an admin explicitly activates it in the Command Centre.

UPDATE agents
SET development_status = 'Ready for Testing',
    updated_at = NOW()
WHERE id = 'agent-01-current-affairs'
  AND development_status = 'Not Built';

UPDATE agent_configurations
SET configuration = jsonb_set(
      COALESCE(configuration, '{}'::jsonb),
      '{sources}',
      '[
        {"id":"src-pib","name":"PIB (Press Information Bureau)","category":"PIB","url":"https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3","enabled":true},
        {"id":"src-hindu","name":"The Hindu (National)","category":"Newspaper","url":"https://www.thehindu.com/news/national/feeder/default.rss","enabled":true},
        {"id":"src-ie-explained","name":"The Indian Express (Explained)","category":"Newspaper","url":"https://indianexpress.com/section/explained/feed/","enabled":true},
        {"id":"src-prs","name":"PRS Legislative Research","category":"Research","url":"https://prsindia.org/rss.xml","enabled":true},
        {"id":"src-dte","name":"Down To Earth (Environment & S&T)","category":"Research","url":"https://www.downtoearth.org.in/rss/news","enabled":false}
      ]'::jsonb,
      true
    ),
    updated_at = NOW()
WHERE agent_id = 'agent-01-current-affairs'
  AND (configuration->'sources') IS NULL;
