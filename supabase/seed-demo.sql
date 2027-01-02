-- Demo account data. Run this in the Supabase SQL editor.
--
-- First create the demo user: Authentication -> Users -> Add user, with
-- "Auto Confirm User" ticked. Use the same email below.
--
-- Running it again deletes the demo user's data and adds it fresh, with dates
-- relative to today. It touches no other user.

do $$
declare
  demo_email constant text := 'demo@placement-tracker.example';
  demo_id uuid;
  app_id uuid;
  today constant date := (now() at time zone 'Asia/Kolkata')::date;
  app record;
begin
  -- Protects a real account from a wrong email above.
  if demo_email not like 'demo@%' then
    raise exception 'The demo email must start with demo@';
  end if;

  select id into demo_id from auth.users where email = demo_email;
  if demo_id is null then
    raise exception 'Create the demo user first: %', demo_email;
  end if;

  delete from public.reminders_sent where user_id = demo_id;
  delete from public.applications where user_id = demo_id; -- also deletes rounds
  update public.profiles set timezone = 'Asia/Kolkata' where id = demo_id;

  -- Day numbers count from today: -3 is three days ago, 2 is in two days.
  for app in
    select * from (values
      ('Northwind Labs',     'Software Engineer Intern',  'wishlist',  null, 1,    'Ask a senior for a referral.'),
      ('Bluepeak Systems',   'Backend Developer',         'wishlist',  null, 5,    'Needs a one-page resume.'),
      ('Quanta Retail',      'Data Analyst Intern',       'wishlist',  null, -2,   'Check whether late applications are accepted.'),
      ('Orbit Payments',     'Full Stack Developer',      'applied',   -4,   null, 'Applied through the campus portal.'),
      ('Fernhill Software',  'Frontend Developer Intern', 'applied',   -9,   null, null),
      ('Cobalt Cloud',       'Cloud Support Engineer',    'oa',        -8,   null, 'Two coding questions and 20 MCQs.'),
      ('Lumen Analytics',    'Machine Learning Intern',   'interview', -15,  null, 'Revise statistics and SQL joins.'),
      ('Harbor Robotics',    'Embedded Systems Intern',   'interview', -18,  null, 'Be ready to explain the line follower project.'),
      ('Maple Health Tech',  'Software Engineer',         'offer',     -30,  4,    'Reply to the offer before the deadline.'),
      ('Silverline Telecom', 'Network Engineer Trainee',  'rejected',  -25,  null, 'Revise subnetting for next time.')
    ) as t (company, role, status, applied_day, deadline_day, notes)
  loop
    insert into public.applications
      (user_id, company, role, status, applied_on, deadline_at, notes)
    values (
      demo_id, app.company, app.role, app.status,
      today + app.applied_day,
      ((today + app.deadline_day) + time '18:00') at time zone 'Asia/Kolkata',
      app.notes
    )
    returning id into app_id;

    insert into public.rounds
      (application_id, user_id, type, scheduled_at, status, notes)
    select
      app_id, demo_id, r.type,
      ((today + r.round_day) + r.round_time) at time zone 'Asia/Kolkata',
      r.status, r.notes
    from (values
      ('Cobalt Cloud',       'oa',         2,   time '10:00', 'scheduled', 'Keep the ID card ready.'),
      ('Lumen Analytics',    'oa',         -6,  time '11:00', 'done',      'Solved both questions.'),
      ('Lumen Analytics',    'technical',  1,   time '15:30', 'scheduled', 'Video call.'),
      ('Harbor Robotics',    'technical',  -5,  time '12:00', 'done',      'Asked about interrupts and timers.'),
      ('Harbor Robotics',    'managerial', 6,   time '16:00', 'scheduled', null),
      ('Maple Health Tech',  'technical',  -14, time '10:30', 'done',      null),
      ('Maple Health Tech',  'hr',         -10, time '14:00', 'done',      'Discussed the joining date.'),
      ('Silverline Telecom', 'technical',  -12, time '11:30', 'done',      null)
    ) as r (company, type, round_day, round_time, status, notes)
    where r.company = app.company;
  end loop;
end
$$;
