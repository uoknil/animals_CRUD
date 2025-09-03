class Animal {
  constructor(name, age, isPet, birthDate) {
    this.name = String(name);
    this.age = Number(age);
    this.isPet = Boolean(isPet);

    if (birthDate) {
      const d = new Date(birthDate);
      this.birthDate = Number.isFinite(d.getTime()) ? d : null;
    } else {
      this.birthDate = null;
    }
  }
}

class Model {
  static ID = 1;

  constructor() {
    this.resources = new Map();
  }

  add(resource) {
    resource.id = Model.ID++;
    this.resources.set(resource.id, resource);
  }

  get(id) {
    const numId = this._ensureValidId(id);
    return this.resources.get(numId);
  }

  getAll() {
    return Array.from(this.resources.values());
  }

  _ensureValidId(id) {
    const numId = Number(id);
    if (!Number.isFinite(numId)) {
      throw new Error(`Given id must be a number, but is "${id}"`);
    }
    return numId;
  }

  create(resource) {
    this.add(resource);
    return resource;
  }

  update(id, resource) {
    const numId = this._ensureValidId(id);
    const target = this.resources.get(numId);
    if (!target) {
      throw new Error(`Resource with id ${numId} does not exist and cannot be updated.`);
    }

    // id niemals überschreiben
    const { id: _ignore, ...data } = resource;
    Object.assign(target, data);

    return target;
  }

  delete(id) {
    const numId = this._ensureValidId(id);
    return this.resources.delete(numId);
  }
}

const model = new Model();

model.add(new Animal("Cat",   3, true,  "2022-06-01"));
model.add(new Animal("Dog",   5, true,  "2020-11-15"));
model.add(new Animal("Tiger", 7, false)); // ohne Datum ok

module.exports = model;
