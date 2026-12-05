import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vatpayscfsloysysfjxp.supabase.co'
const supabaseKey = 'sb_publishable_862BZhDHwiO3T0QtEpmjng_XNtfMSiY'

export const supabase = createClient(supabaseUrl, supabaseKey)