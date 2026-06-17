-- Migration: Drop Django infrastructure tables
-- These tables are purely Django-framework-specific and have no role in the SvelteKit app.
-- Data in these tables is not needed for the new application.

-- Drop FK constraints that reference tables we're about to drop
ALTER TABLE ONLY public.auth_group_permissions DROP CONSTRAINT IF EXISTS auth_group_permissio_permission_id_84c5c92e_fk_auth_perm;
ALTER TABLE ONLY public.auth_group_permissions DROP CONSTRAINT IF EXISTS auth_group_permissions_group_id_b120cbf9_fk_auth_group_id;
ALTER TABLE ONLY public.auth_permission DROP CONSTRAINT IF EXISTS auth_permission_content_type_id_2f476e4b_fk_django_co;
ALTER TABLE ONLY public.django_admin_log DROP CONSTRAINT IF EXISTS django_admin_log_content_type_id_c4bce8eb_fk_django_co;
ALTER TABLE ONLY public.django_admin_log DROP CONSTRAINT IF EXISTS django_admin_log_user_id_c564eba6_fk_tcf_website_user_id;
ALTER TABLE ONLY public.social_auth_usersocialauth DROP CONSTRAINT IF EXISTS social_auth_usersoci_user_id_17d28448_fk_tcf_websi;
ALTER TABLE ONLY public.tcf_website_user_groups DROP CONSTRAINT IF EXISTS tcf_website_user_groups_group_id_a713af88_fk_auth_group_id;
ALTER TABLE ONLY public.tcf_website_user_groups DROP CONSTRAINT IF EXISTS tcf_website_user_groups_user_id_ce768a1b_fk_tcf_website_user_id;
ALTER TABLE ONLY public.tcf_website_user_user_permissions DROP CONSTRAINT IF EXISTS tcf_website_user_use_permission_id_e46f99be_fk_auth_perm;
ALTER TABLE ONLY public.tcf_website_user_user_permissions DROP CONSTRAINT IF EXISTS tcf_website_user_use_user_id_e6229a6c_fk_tcf_websi;

-- Drop tables: silk profiling
DROP TABLE IF EXISTS public.silk_profile_queries CASCADE;
DROP TABLE IF EXISTS public.silk_profile CASCADE;
DROP TABLE IF EXISTS public.silk_sqlquery CASCADE;
DROP TABLE IF EXISTS public.silk_request CASCADE;
DROP TABLE IF EXISTS public.silk_response CASCADE;

-- Drop tables: django admin/infra
DROP TABLE IF EXISTS public.django_admin_log CASCADE;
DROP TABLE IF EXISTS public.django_content_type CASCADE;
DROP TABLE IF EXISTS public.django_migrations CASCADE;
DROP TABLE IF EXISTS public.django_session CASCADE;

-- Drop tables: auth (Django's auth framework)
DROP TABLE IF EXISTS public.auth_group_permissions CASCADE;
DROP TABLE IF EXISTS public.auth_permission CASCADE;
DROP TABLE IF EXISTS public.auth_group CASCADE;

-- Drop tables: social auth (python-social-auth)
DROP TABLE IF EXISTS public.social_auth_association CASCADE;
DROP TABLE IF EXISTS public.social_auth_code CASCADE;
DROP TABLE IF EXISTS public.social_auth_nonce CASCADE;
DROP TABLE IF EXISTS public.social_auth_partial CASCADE;
DROP TABLE IF EXISTS public.social_auth_usersocialauth CASCADE;

-- Drop tables: Django user junction tables (groups/permissions M2M)
DROP TABLE IF EXISTS public.tcf_website_user_groups CASCADE;
DROP TABLE IF EXISTS public.tcf_website_user_user_permissions CASCADE;

-- Drop orphaned sequences
DROP SEQUENCE IF EXISTS public.auth_group_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.auth_group_permissions_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.auth_permission_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.django_admin_log_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.django_content_type_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.django_migrations_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.silk_profile_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.silk_profile_queries_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.silk_sqlquery_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.social_auth_association_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.social_auth_code_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.social_auth_nonce_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.social_auth_partial_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.social_auth_usersocialauth_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.tcf_website_user_groups_id_seq CASCADE;
DROP SEQUENCE IF EXISTS public.tcf_website_user_user_permissions_id_seq CASCADE;
