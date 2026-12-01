import { TagEntity } from '../entities/tag.entity';

export interface ITagRepository {
  findForUser(id: number, userId: number): Promise<TagEntity | null>;
  findAllForUser(userId: number): Promise<TagEntity[]>;
  /** The ids in the list that do not belong to the user. */
  missingIds(ids: number[], userId: number): Promise<number[]>;
  create(tag: TagEntity): Promise<TagEntity>;
  update(tag: TagEntity): Promise<TagEntity>;
  delete(tag: TagEntity): Promise<void>;
}
