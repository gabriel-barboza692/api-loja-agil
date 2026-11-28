import type { UniqueId } from '../vo/unique-id.value-object.js';

export abstract class Entity {
  protected constructor(readonly id: UniqueId) {}

  equals(other?: Entity): boolean {
    if (other === undefined) {
      return false;
    }
    if (other.constructor !== this.constructor) {
      return false;
    }
    return this.id.equals(other.id);
  }
}
