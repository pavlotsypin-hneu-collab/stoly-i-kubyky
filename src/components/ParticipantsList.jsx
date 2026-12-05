import Avatar from './Avatar.jsx';

/** participants: [{id, name, role: 'Організатор'|'Гравець', isMe}], queueNames: string[] */
export default function ParticipantsList({ participants, queueNames = [] }) {
  return (
    <>
      <h2 className="text-h3 text-primary">Учасники</h2>
      <ul className="mt-4 flex flex-col gap-4">
        {participants.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <Avatar name={p.name} />
            <div>
              <div className="text-label text-primary">{p.name}{p.isMe ? ' (ви)' : ''}</div>
              <div className="text-caption text-secondary">{p.role}</div>
            </div>
          </li>
        ))}
      </ul>
      {queueNames.length > 0 && <p className="mt-4 text-caption text-secondary">У черзі: {queueNames.join(', ')}</p>}
    </>
  );
}
