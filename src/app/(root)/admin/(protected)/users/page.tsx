import { db } from '@/lib/db';
import { requireUser } from '@/lib/admin';
import { createUser, updateUser } from '@/lib/admin-actions';
import { Notice } from '@/components/notice';
function RoleSelect({ value = 'EDITOR' }: { value?: string }) {
  return <label>Role<select name="roleName" defaultValue={value}><option value="EDITOR">Content editor</option><option value="ADMIN">Administrator</option><option value="RECRUITER">Recruiter</option><option value="B2B_MANAGER">B2B manager</option></select></label>;
}
export default async function Users({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const actor = await requireUser(true);
  const { notice } = await searchParams;
  const users = await db.user.findMany({ select: { id: true, email: true, roleName: true, active: true }, orderBy: { email: 'asc' } });
  return <><h1>Users</h1><Notice code={notice}/>
    <section className="admin-section"><h2>Create a user</h2>
      <form className="stack editor-form" action={createUser}>
        <label>Email<input type="email" name="email" required autoComplete="off" maxLength={254}/></label>
        <label>Initial password (at least 14 characters)<input type="password" name="password" required minLength={14} maxLength={128} autoComplete="new-password"/></label>
        <RoleSelect/><button className="button">Create user</button>
      </form>
    </section>
    <section className="admin-section stack"><h2>Manage accounts</h2>
      {users.map(user => <article className="record" key={user.id}>
        <h3>{user.email}</h3>
        {user.id === actor.id ? <p>Administrator · current account</p> :
          <form action={updateUser.bind(null, user.id)} className="selector">
            <RoleSelect value={user.roleName}/>
            <label>Account status<select name="active" defaultValue={user.active ? 'yes' : 'no'}><option value="yes">Active</option><option value="no">Disabled</option></select></label>
            <label>New password (optional)<input type="password" name="password" minLength={14} maxLength={128} autoComplete="new-password"/></label>
            <button className="button secondary">Save user</button>
          </form>}
      </article>)}
    </section>
  </>;
}
