-- The publishers the site may link to, one row each, and what each may be used for.
-- The owner adds, changes and removes them at /admin/sources. Until this table
-- existed they were content/sources.yaml, which now only holds a copy: the
-- nightly backup writes it, and CI and fresh clones read it.
--
-- One block, because Vercel's query editor runs a single command at a time. It
-- also means that if any part fails, nothing is changed.
do $migration$
begin
  create table public.publisher (
    name text primary key check (length(name) between 1 and 200),
    -- The whole entry, in the shape publisherSchema in src/content/schema.ts describes.
    data jsonb not null check (length(data::text) < 20000),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint publisher_name_matches check (data ->> 'name' = name)
  );
  create trigger touch_publisher before update on public.publisher
    for each row execute function private.touch_draft();

  -- Anyone may read the list: the "What we believe" page shows all of it.
  -- Only the owner may change it.
  alter table public.publisher enable row level security;
  revoke all on public.publisher from anon, authenticated;
  grant select on public.publisher to anon, authenticated;
  grant insert, update, delete on public.publisher to authenticated;
  grant select, insert, update, delete on public.publisher to service_role;

  create policy "Anyone can read publishers" on public.publisher
    for select to anon, authenticated using (true);
  create policy "The owner adds publishers" on public.publisher
    for insert to authenticated with check ((select public.is_site_owner()));
  create policy "The owner changes publishers" on public.publisher
    for update to authenticated
    using ((select public.is_site_owner())) with check ((select public.is_site_owner()));
  create policy "The owner removes publishers" on public.publisher
    for delete to authenticated using ((select public.is_site_owner()));

  -- The list as it stood in content/sources.yaml.
  insert into public.publisher (name, data)
  select data ->> 'name', data from (values
      ($json${"name":"Got Questions Ministries","kind":"approved","sites":["gotquestions.org"],"channels":["@gotquestions"],"statement":"https://www.gotquestions.org/faith.html","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Stand to Reason","kind":"approved","sites":["str.org"],"channels":["@STRvideos"],"statement":"https://www.str.org/statement-of-faith","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The Gospel Coalition","kind":"approved","sites":["thegospelcoalition.org"],"channels":["@thegospelcoalition"],"statement":"https://www.thegospelcoalition.org/about/foundation-documents/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The Gospel Coalition Canada","kind":"approved","sites":["ca.thegospelcoalition.org"],"statement":"https://www.thegospelcoalition.org/about/foundation-documents/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Themelios (The Gospel Coalition)","kind":"approved","sites":["thegospelcoalition.org"],"statement":"https://www.thegospelcoalition.org/about/foundation-documents/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"CrossExamined","kind":"approved","sites":["crossexamined.org"],"channels":["@CrossExamined"],"statement":"https://crossexamined.org/about/","note":"Adopts the Apostles' Creed. Approved by the site owner.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Crossway","kind":"approved","sites":["crossway.org"],"channels":["@CrosswayBooks"],"statement":"https://www.crossway.org/statement-of-faith/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Ligonier Ministries","kind":"approved","sites":["ligonier.org"],"channels":["@ligonier"],"statement":"https://www.ligonier.org/what-we-believe","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Reasonable Faith","kind":"approved","sites":["reasonablefaith.org"],"channels":["@drcraigvideos"],"statement":"https://www.reasonablefaith.org/statement-of-faith","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Reasons to Believe","kind":"approved","sites":["reasons.org"],"channels":["@RTB_official"],"statement":"https://reasons.org/what-we-believe","note":"Old-earth view of creation.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Answers in Genesis","kind":"approved","sites":["answersingenesis.org"],"channels":["@answersingenesis"],"statement":"https://answersingenesis.org/about/faith/","note":"Young-earth view of creation.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Give Me An Answer","kind":"approved","sites":["givemeananswer.org"],"channels":["@givemeananswer"],"statement":"https://www.gracecommunity.info/statement-of-faith","statement_from":"Grace Community Church","note":"Cliffe Knechtle's ministry. He pastors Grace Community Church.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"BibleProject","kind":"approved","sites":["bibleproject.com"],"channels":["@bibleproject"],"statement":"https://help.bibleproject.com/hc/en-us/articles/4479369701015-Where-can-I-find-BibleProject-s-statement-of-beliefs","note":"Confesses the Trinity. Approved by the site owner.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Biola University","kind":"approved","sites":["biola.edu"],"channels":["@BiolaUniversity"],"statement":"https://www.biola.edu/about/theological-positions","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Biola Magazine","kind":"approved","sites":["biola.edu"],"statement":"https://www.biola.edu/about/theological-positions","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"bethinking.org (UCCF)","kind":"approved","sites":["bethinking.org"],"statement":"https://www.uccf.org.uk/about/doctrinal-basis","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The Good Book Company","kind":"approved","sites":["thegoodbook.com"],"statement":"https://www.thegoodbook.com/statement-of-faith","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Southern Seminary","kind":"approved","sites":["sbts.edu"],"channels":["@SouthernSeminary"],"statement":"https://www.sbts.edu/abstract-of-principles/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Apologetics Canada","kind":"approved","sites":["apologeticscanada.com"],"channels":["@ApologeticsCanada"],"statement":"https://apologeticscanada.com/statement-of-faith/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Associates for Biblical Research","kind":"approved","sites":["biblearchaeology.org"],"channels":["@DiggingForTruth"],"statement":"https://biblearchaeology.org/about/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Colson Center (Breakpoint)","kind":"approved","sites":["colsoncenter.org"],"statement":"https://colsoncenter.org/statement-of-faith/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Oxford Centre for Christian Apologetics","kind":"approved","sites":["theocca.org"],"channels":["@OCCAThinkingFaith"],"statement":"https://theocca.org/statement-of-faith/","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Gospel in Life","kind":"approved","sites":["gospelinlife.com"],"channels":["@gospelinlife"],"statement":"https://www.thegospelcoalition.org/about/foundation-documents/","statement_from":"The Gospel Coalition","note":"Timothy Keller's ministry. He co-founded The Gospel Coalition.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Penguin Random House","kind":"approved","sites":["penguinrandomhouse.com"],"authors":["Timothy Keller"],"statement":"https://www.thegospelcoalition.org/about/foundation-documents/","statement_from":"The Gospel Coalition","note":"A general publisher, approved only for books by the authors listed.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Desiring God","kind":"approved","sites":["desiringgod.org"],"channels":["@desiringGod"],"statement":"https://www.desiringgod.org/about/affirmation-of-faith","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Lee Strobel","kind":"approved","sites":["leestrobel.com"],"statement":"https://www.ccu.edu/about/statement-of-faith/","statement_from":"Colorado Christian University","note":"The university is home to the Lee Strobel Center. Approved by the site owner.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Sean McDowell","kind":"approved","sites":["seanmcdowell.org"],"channels":["@SeanMcDowell"],"statement":"https://www.biola.edu/about/theological-positions","statement_from":"Biola University","note":"He teaches apologetics at Biola. Approved by the site owner.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Gary Habermas","kind":"approved","sites":["garyhabermas.com"],"channels":["@garyhabermas1473"],"statement":"https://www.liberty.edu/about/doctrinal-statement/","statement_from":"Liberty University","note":"He teaches at Liberty. Approved by the site owner.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Mike Winger","kind":"approved","sites":["biblethinker.org"],"channels":["@MikeWinger"],"statement":"https://graceevfree.org/what-we-believe/","statement_from":"Grace Evangelical Free Church","note":"His home church. His own site says he affirms and has signed this statement.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Bible Hub","kind":"reference","sites":["biblehub.com"],"statement":null,"note":"Hebrew and Greek lexicons and public-domain commentaries. Joseph Thayer, who edited the Greek lexicon, was a Unitarian, so notes about who Christ is or what he did need an approved source.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Biblical Archaeology Society","kind":"reference","sites":["biblicalarchaeology.org"],"statement":null,"checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Stanford Encyclopedia of Philosophy","kind":"reference","sites":["plato.stanford.edu"],"statement":null,"checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The British Museum","kind":"museum","sites":["britishmuseum.org"],"statement":null,"note":"Linked only as the source for a historical piece it holds. Approved by the site owner for that use.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The Israel Museum, Jerusalem","kind":"museum","sites":["imj.org.il"],"statement":null,"note":"Linked only as the source for a historical piece it holds. Approved by the site owner for that use.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The John Rylands Library","kind":"museum","sites":["digitalcollections.manchester.ac.uk"],"statement":null,"note":"Linked only as the source for a historical piece it holds. Approved by the site owner for that use.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The Church of Jesus Christ of Latter-day Saints","kind":"own_teaching","sites":["churchofjesuschrist.org"],"statement":null,"note":"Cited only to show what this church teaches. It doesn't affirm the standard.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Jehovah's Witnesses","kind":"own_teaching","sites":["jw.org"],"statement":null,"note":"Cited only to show what this group teaches. It doesn't affirm the standard.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Alex O'Connor","kind":"other_view","sites":[],"channels":["@CosmicSkeptic","@AlexOConnorClips"],"statement":null,"note":"Skeptic.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"The Bart Ehrman Blog","kind":"other_view","sites":["ehrmanblog.org"],"statement":null,"note":"Agnostic New Testament scholar.","checked_at":"2026-12-13"}$json$::jsonb),
      ($json${"name":"Bible & Archaeology","kind":"other_view","sites":[],"channels":["@bibleandarch"],"statement":null,"note":"University channel that takes a critical view of the Bible's history.","checked_at":"2026-12-13"}$json$::jsonb)
  ) as list (data);
end
$migration$;
