select user_id,
       email,
       role,
       is_active,
       password_hash
  from users
 where email = 'admin@university.edu';