// Script to update admin email and password in Supabase
import bcrypt from 'bcrypt';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from project root
dotenv.config({ path: join(__dirname, '../../.env') });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const NEW_EMAIL = process.env.ADMIN_EMAIL;
const NEW_PASSWORD = process.env.ADMIN_PASSWORD;
const OLD_EMAIL_PATTERNS = ['admin', 'Admin']; // partial match for old admin emails

if (!NEW_EMAIL || !NEW_PASSWORD) {
  console.error('❌ Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables.');
  process.exit(1);
}

async function updateAdmin() {
  console.log('🔍 Searching for admin user in Supabase...');

  // Find all users with role = 'admin'
  const { data: admins, error } = await supabase
    .from('users')
    .select('id, email, role')
    .eq('role', 'admin');

  if (error) {
    console.error('❌ Error fetching admins:', error.message);
    process.exit(1);
  }

  if (!admins || admins.length === 0) {
    console.log('⚠️  No admin user found. Creating new admin...');
    // Create new admin
    const hash = await bcrypt.hash(NEW_PASSWORD, 12);
    const { data: newAdmin, error: createError } = await supabase
      .from('users')
      .insert({
        email: NEW_EMAIL,
        password_hash: hash,
        first_name: 'Admin',
        last_name: '',
        role: 'admin',
      })
      .select('id, email, role')
      .single();

    if (createError) {
      console.error('❌ Error creating admin:', createError.message);
      process.exit(1);
    }

    console.log('✅ New admin created:', newAdmin);
    return;
  }

  console.log('Found admin(s):', admins.map(a => a.email).join(', '));

  // Hash new password
  const newHash = await bcrypt.hash(NEW_PASSWORD, 12);

  // Update ALL admin users - change email + password
  for (const admin of admins) {
    const { error: updateError } = await supabase
      .from('users')
      .update({
        email: NEW_EMAIL,
        password_hash: newHash,
        updated_at: new Date().toISOString(),
      })
      .eq('id', admin.id);

    if (updateError) {
      console.error(`❌ Error updating admin ${admin.email}:`, updateError.message);
    } else {
      console.log(`✅ Updated admin: ${admin.email} → ${NEW_EMAIL} with new password`);
    }
  }

  console.log('\n✅ Done! Admin credentials updated successfully.');
  console.log(`   📧 Email: ${NEW_EMAIL}`);
}

updateAdmin().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
