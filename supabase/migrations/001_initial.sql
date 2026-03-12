-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (synced from auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name VARCHAR(100),
  email VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Teams
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  short_name VARCHAR(20),
  api_id INTEGER UNIQUE,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Premier League 2024/25 teams
INSERT INTO teams (name, short_name, api_id, logo_url) VALUES
  ('Arsenal', 'ARS', 42, 'https://media.api-sports.io/football/teams/42.png'),
  ('Aston Villa', 'AVL', 66, 'https://media.api-sports.io/football/teams/66.png'),
  ('Bournemouth', 'BOU', 35, 'https://media.api-sports.io/football/teams/35.png'),
  ('Brentford', 'BRE', 55, 'https://media.api-sports.io/football/teams/55.png'),
  ('Brighton', 'BHA', 51, 'https://media.api-sports.io/football/teams/51.png'),
  ('Chelsea', 'CHE', 49, 'https://media.api-sports.io/football/teams/49.png'),
  ('Crystal Palace', 'CRY', 52, 'https://media.api-sports.io/football/teams/52.png'),
  ('Everton', 'EVE', 45, 'https://media.api-sports.io/football/teams/45.png'),
  ('Fulham', 'FUL', 36, 'https://media.api-sports.io/football/teams/36.png'),
  ('Ipswich Town', 'IPS', 57, 'https://media.api-sports.io/football/teams/57.png'),
  ('Leicester City', 'LEI', 46, 'https://media.api-sports.io/football/teams/46.png'),
  ('Liverpool', 'LIV', 40, 'https://media.api-sports.io/football/teams/40.png'),
  ('Manchester City', 'MCI', 50, 'https://media.api-sports.io/football/teams/50.png'),
  ('Manchester United', 'MUN', 33, 'https://media.api-sports.io/football/teams/33.png'),
  ('Newcastle United', 'NEW', 34, 'https://media.api-sports.io/football/teams/34.png'),
  ('Nottingham Forest', 'NFO', 65, 'https://media.api-sports.io/football/teams/65.png'),
  ('Southampton', 'SOU', 41, 'https://media.api-sports.io/football/teams/41.png'),
  ('Tottenham Hotspur', 'TOT', 47, 'https://media.api-sports.io/football/teams/47.png'),
  ('West Ham United', 'WHU', 48, 'https://media.api-sports.io/football/teams/48.png'),
  ('Wolverhampton', 'WOL', 39, 'https://media.api-sports.io/football/teams/39.png');

-- Fixtures
CREATE TABLE fixtures (
  id SERIAL PRIMARY KEY,
  api_fixture_id INTEGER UNIQUE,
  gameweek INTEGER NOT NULL,
  season VARCHAR(10) NOT NULL DEFAULT '2024',
  home_team_id INTEGER REFERENCES teams(id),
  away_team_id INTEGER REFERENCES teams(id),
  home_team_name VARCHAR(100) NOT NULL,
  away_team_name VARCHAR(100) NOT NULL,
  home_team_logo TEXT,
  away_team_logo TEXT,
  home_score INTEGER,
  away_score INTEGER,
  kickoff_time TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) DEFAULT 'NS',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_fixtures_gameweek ON fixtures(gameweek, season);

-- Leagues
CREATE TABLE leagues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  invite_code VARCHAR(20) UNIQUE NOT NULL,
  season VARCHAR(10) NOT NULL DEFAULT '2024',
  elimination_mode VARCHAR(20) NOT NULL DEFAULT 'admin_decides',
  prize_pot DECIMAL(10,2) DEFAULT 0,
  prize_currency VARCHAR(5) DEFAULT 'GBP',
  status VARCHAR(20) DEFAULT 'active',
  current_gameweek INTEGER DEFAULT 1,
  season_number INTEGER DEFAULT 1,
  max_players INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leagues_admin ON leagues(admin_id);
CREATE INDEX idx_leagues_invite ON leagues(invite_code);

-- League members
CREATE TABLE league_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id UUID REFERENCES leagues(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'active',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  eliminated_round INTEGER,
  UNIQUE(league_id, user_id)
);

CREATE INDEX idx_members_league ON league_members(league_id);
CREATE INDEX idx_members_user ON league_members(user_id);

-- Rounds
CREATE TABLE rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id UUID REFERENCES leagues(id) ON DELETE CASCADE,
  gameweek INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'open',
  deadline TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(league_id, gameweek)
);

CREATE INDEX idx_rounds_league ON rounds(league_id);

-- Picks
CREATE TABLE picks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id UUID REFERENCES rounds(id) ON DELETE CASCADE,
  league_id UUID REFERENCES leagues(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  gameweek INTEGER NOT NULL,
  team_picked VARCHAR(100) NOT NULL,
  team_api_id INTEGER,
  team_logo TEXT,
  result VARCHAR(20) DEFAULT 'pending',
  fixture_id INTEGER REFERENCES fixtures(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(round_id, user_id)
);

CREATE INDEX idx_picks_round ON picks(round_id);
CREATE INDEX idx_picks_user_league ON picks(user_id, league_id);

-- Used teams per player per league
CREATE TABLE used_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id UUID REFERENCES leagues(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  team_api_id INTEGER NOT NULL,
  team_name VARCHAR(100) NOT NULL,
  season_number INTEGER DEFAULT 1,
  used_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(league_id, user_id, team_api_id, season_number)
);

CREATE INDEX idx_used_teams_league_user ON used_teams(league_id, user_id);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE picks ENABLE ROW LEVEL SECURITY;
ALTER TABLE used_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE fixtures ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Teams: public read
CREATE POLICY "Teams are public" ON teams FOR SELECT USING (true);

-- Fixtures: public read
CREATE POLICY "Fixtures are public" ON fixtures FOR SELECT USING (true);

-- Leagues: members can read their leagues
CREATE POLICY "Members can view leagues" ON leagues FOR SELECT
  USING (
    auth.uid() = admin_id OR
    EXISTS (SELECT 1 FROM league_members WHERE league_id = leagues.id AND user_id = auth.uid())
  );
CREATE POLICY "Authenticated users can create leagues" ON leagues FOR INSERT
  WITH CHECK (auth.uid() = admin_id);
CREATE POLICY "Admin can update league" ON leagues FOR UPDATE
  USING (auth.uid() = admin_id);

-- League members: members can view, join
CREATE POLICY "Members can view league members" ON league_members FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM league_members lm WHERE lm.league_id = league_members.league_id AND lm.user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM leagues l WHERE l.id = league_members.league_id AND l.admin_id = auth.uid())
  );
CREATE POLICY "Users can join leagues" ON league_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin can update member status" ON league_members FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM leagues WHERE id = league_members.league_id AND admin_id = auth.uid())
    OR auth.uid() = user_id
  );

-- Rounds: members can view
CREATE POLICY "League members can view rounds" ON rounds FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM league_members WHERE league_id = rounds.league_id AND user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM leagues WHERE id = rounds.league_id AND admin_id = auth.uid())
  );
CREATE POLICY "Admin can manage rounds" ON rounds FOR ALL
  USING (EXISTS (SELECT 1 FROM leagues WHERE id = rounds.league_id AND admin_id = auth.uid()));

-- Picks: users see own picks + all picks in their leagues
CREATE POLICY "Users can view picks in their leagues" ON picks FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM league_members WHERE league_id = picks.league_id AND user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM leagues WHERE id = picks.league_id AND admin_id = auth.uid())
  );
CREATE POLICY "Users can insert own picks" ON picks FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own pending picks" ON picks FOR UPDATE
  USING (auth.uid() = user_id);

-- Used teams: users see their own + league admin
CREATE POLICY "Users can view own used teams" ON used_teams FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM leagues WHERE id = used_teams.league_id AND admin_id = auth.uid())
  );
CREATE POLICY "System can insert used teams" ON used_teams FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
