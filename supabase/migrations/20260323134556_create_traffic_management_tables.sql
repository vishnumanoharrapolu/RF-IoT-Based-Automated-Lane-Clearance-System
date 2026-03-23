/*
  # Traffic Management System Database Schema

  ## Overview
  Creates tables to store IoT data from the automated lane clearance system including
  traffic density readings, emergency events, and lane status changes.

  ## New Tables
  
  ### `traffic_density_logs`
  - `id` (uuid, primary key) - Unique identifier for each log entry
  - `timestamp` (timestamptz) - When the reading was taken
  - `lane_1_density` (integer) - Density percentage for Lane 1 (0-100)
  - `lane_2_density` (integer) - Density percentage for Lane 2 (0-100)
  - `lane_3_density` (integer) - Density percentage for Lane 3 (0-100)
  - `lane_4_density` (integer) - Density percentage for Lane 4 (0-100)
  - `active_lane` (integer) - Which lane has green signal (1-4)
  - `created_at` (timestamptz) - Record creation timestamp

  ### `emergency_events`
  - `id` (uuid, primary key) - Unique identifier for each emergency event
  - `timestamp` (timestamptz) - When the emergency was triggered
  - `emergency_lane` (integer) - Lane cleared for emergency vehicle (1-4)
  - `duration` (integer) - Duration of emergency mode in seconds
  - `status` (text) - Event status (active, completed)
  - `created_at` (timestamptz) - Record creation timestamp

  ### `lane_status_history`
  - `id` (uuid, primary key) - Unique identifier for each status change
  - `timestamp` (timestamptz) - When the status changed
  - `lane_number` (integer) - Lane number (1-4)
  - `signal_status` (text) - Signal color (red, yellow, green)
  - `reason` (text) - Reason for change (density, emergency, manual)
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on all tables
  - Allow anonymous read access for demo purposes
  - Allow anonymous insert access for IoT simulation

  ## Notes
  - Data is retained for analysis and visualization
  - Timestamps use timezone-aware format for accurate tracking
  - All tables have indexes on timestamp for efficient querying
*/

-- Create traffic_density_logs table
CREATE TABLE IF NOT EXISTS traffic_density_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now() NOT NULL,
  lane_1_density integer DEFAULT 0 CHECK (lane_1_density >= 0 AND lane_1_density <= 100),
  lane_2_density integer DEFAULT 0 CHECK (lane_2_density >= 0 AND lane_2_density <= 100),
  lane_3_density integer DEFAULT 0 CHECK (lane_3_density >= 0 AND lane_3_density <= 100),
  lane_4_density integer DEFAULT 0 CHECK (lane_4_density >= 0 AND lane_4_density <= 100),
  active_lane integer CHECK (active_lane >= 1 AND active_lane <= 4),
  created_at timestamptz DEFAULT now()
);

-- Create emergency_events table
CREATE TABLE IF NOT EXISTS emergency_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now() NOT NULL,
  emergency_lane integer NOT NULL CHECK (emergency_lane >= 1 AND emergency_lane <= 4),
  duration integer DEFAULT 0,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at timestamptz DEFAULT now()
);

-- Create lane_status_history table
CREATE TABLE IF NOT EXISTS lane_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now() NOT NULL,
  lane_number integer NOT NULL CHECK (lane_number >= 1 AND lane_number <= 4),
  signal_status text NOT NULL CHECK (signal_status IN ('red', 'yellow', 'green')),
  reason text DEFAULT 'density' CHECK (reason IN ('density', 'emergency', 'manual')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_traffic_density_timestamp ON traffic_density_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_emergency_events_timestamp ON emergency_events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_lane_status_timestamp ON lane_status_history(timestamp DESC);

-- Enable Row Level Security
ALTER TABLE traffic_density_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE lane_status_history ENABLE ROW LEVEL SECURITY;

-- Create policies for anonymous access (demo purposes)
CREATE POLICY "Allow anonymous read access to traffic density logs"
  ON traffic_density_logs FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert to traffic density logs"
  ON traffic_density_logs FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous read access to emergency events"
  ON emergency_events FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert to emergency events"
  ON emergency_events FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update to emergency events"
  ON emergency_events FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anonymous read access to lane status history"
  ON lane_status_history FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert to lane status history"
  ON lane_status_history FOR INSERT
  TO anon
  WITH CHECK (true);