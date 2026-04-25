const { sequelize, DocumentIdSequence, Entity, Location, Department } = require('../models');
const { Op } = require('sequelize');

async function generateDocId(entityId, locationId, departmentId) {
  return await sequelize.transaction(async (t) => {
    const [entity, location, department] = await Promise.all([
      Entity.findByPk(entityId, { transaction: t }),
      Location.findByPk(locationId, { transaction: t }),
      Department.findByPk(departmentId, { transaction: t }),
    ]);

    if (!entity)     throw new Error('Entity not found');
    if (!location)   throw new Error('Location not found');
    if (!department) throw new Error('Department not found');

    let seq = await DocumentIdSequence.findOne({
      where: { entity_id: entityId, location_id: locationId, department_id: departmentId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!seq) {
      seq = await DocumentIdSequence.create(
        { entity_id: entityId, location_id: locationId, department_id: departmentId, last_sequence: 0 },
        { transaction: t }
      );
    }

    const next = seq.last_sequence + 1;
    await seq.update({ last_sequence: next }, { transaction: t });

    const seqStr = String(next).padStart(5, '0');
    return `${entity.code.toUpperCase()}-${location.code.toUpperCase()}-${department.code.toUpperCase()}-${seqStr}`;
  });
}

module.exports = { generateDocId };
