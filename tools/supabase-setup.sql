-- ============================================================
-- 单词宫殿 · Supabase 建表脚本
-- 用法:打开 Supabase 项目 → 左侧 SQL Editor → New query
--       → 粘贴本文件全部内容 → 点 Run(显示 Success 即可)
-- ============================================================

create table if not exists public.progress (
  code text primary key,            -- 同步码(相当于一行一个用户)
  data jsonb not null,              -- 学习进度快照 { v, words, meta }
  updated_at timestamptz not null default now()
);

-- 开启行级安全(RLS),再放行匿名读写(前端用的是 anon public key)
alter table public.progress enable row level security;

drop policy if exists "progress_anon_all" on public.progress;
create policy "progress_anon_all" on public.progress
  for all to anon using (true) with check (true);
