require('dotenv').config();
const { Document, Tag, DocumentTag } = require('./src/models');

async function main() {
  // Find a real document
  const doc = await Document.findOne({ where: { is_active: true } });
  if (!doc) { console.log('No active documents'); process.exit(0); }
  console.log('Doc id:', doc.id, 'title:', doc.title);

  try {
    await doc.update({ title: 'Test Update' });
    console.log('Title update OK');
  } catch (e) {
    console.error('Title update failed:', e.message);
  }

  try {
    await DocumentTag.destroy({ where: { document_id: doc.id } });
    console.log('DocumentTag destroy OK');
    const [tag] = await Tag.findOrCreate({ where: { name: 'testupdate' } });
    await DocumentTag.findOrCreate({ where: { document_id: doc.id, tag_id: tag.id } });
    console.log('Tag create OK');
  } catch (e) {
    console.error('Tag update failed:', e.message);
  }

  process.exit(0);
}
main().catch(e => { console.error(e.message); process.exit(1); });
