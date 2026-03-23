import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface TrafficDensityLog {
  id?: string;
  timestamp: string;
  lane_1_density: number;
  lane_2_density: number;
  lane_3_density: number;
  lane_4_density: number;
  active_lane: number;
}

export interface EmergencyEvent {
  id?: string;
  timestamp: string;
  emergency_lane: number;
  duration: number;
  status: 'active' | 'completed';
}

export interface LaneStatusHistory {
  id?: string;
  timestamp: string;
  lane_number: number;
  signal_status: 'red' | 'yellow' | 'green';
  reason: 'density' | 'emergency' | 'manual';
}

export async function logTrafficDensity(data: Omit<TrafficDensityLog, 'id' | 'timestamp'>) {
  const { error } = await supabase
    .from('traffic_density_logs')
    .insert({
      ...data,
      timestamp: new Date().toISOString()
    });

  if (error) console.error('Error logging traffic density:', error);
}

export async function logEmergencyEvent(data: Omit<EmergencyEvent, 'id' | 'timestamp'>) {
  const { data: result, error } = await supabase
    .from('emergency_events')
    .insert({
      ...data,
      timestamp: new Date().toISOString()
    })
    .select();

  if (error) console.error('Error logging emergency event:', error);
  return { data: result };
}

export async function updateEmergencyEvent(id: string, duration: number) {
  const { error } = await supabase
    .from('emergency_events')
    .update({ duration, status: 'completed' })
    .eq('id', id);

  if (error) console.error('Error updating emergency event:', error);
}

export async function logLaneStatus(data: Omit<LaneStatusHistory, 'id' | 'timestamp'>) {
  const { error } = await supabase
    .from('lane_status_history')
    .insert({
      ...data,
      timestamp: new Date().toISOString()
    });

  if (error) console.error('Error logging lane status:', error);
}

export async function getRecentDensityLogs(limit: number = 20) {
  const { data, error } = await supabase
    .from('traffic_density_logs')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching density logs:', error);
    return [];
  }

  return data || [];
}

export async function getRecentEmergencyEvents(limit: number = 10) {
  const { data, error } = await supabase
    .from('emergency_events')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching emergency events:', error);
    return [];
  }

  return data || [];
}
