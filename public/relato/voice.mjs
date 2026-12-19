const key = 'reactiveAvatar.narrationVoice.v1';

export function narrationVoice(voices, storage) {
  const saved = storage.getItem(key);
  const identity = ({ voiceURI, name, lang }) => JSON.stringify([voiceURI, name, lang]);
  if (saved !== null) return voices.find(v => identity(v) === saved);

  // Mantener el criterio original únicamente en la primera reproducción.
  const selected = voices.find(v => v.lang.toLowerCase() === 'es-ar')
    ?? voices.find(v => /^es(-|$)/i.test(v.lang));
  if (selected) storage.setItem(key, identity(selected));
  return selected;
}
