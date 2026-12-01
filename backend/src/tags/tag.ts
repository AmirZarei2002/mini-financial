import { Rules } from '../common/rules';

export class Tag {
  constructor(public id: number | null, public userId: number, public name: string) {
    this.name = Rules.notBlank('name', name, 30);
  }

  rename(name: string): void {
    this.name = Rules.notBlank('name', name, 30);
  }

  toJSON() {
    return { id: this.id, name: this.name };
  }
}
