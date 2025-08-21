/**
 * Data Capsule: core entities & rules (SQLite)
 */
export const DataCapsule = {
  entities: {
    User: { id: 'number', email: 'string', passwordHash: 'argon2id', createdAt: 'ms', updatedAt: 'ms' }
  },
  storage: 'SQLite file in userData',
  migrations: 'simple CREATE TABLE IF NOT EXISTS, evolve with ALTER TABLE later',
  privacy: 'store minimal PII; hash passwords; expose deletion/export'
}
