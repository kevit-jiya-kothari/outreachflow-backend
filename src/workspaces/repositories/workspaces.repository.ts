import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Workspace } from '../schemas/workspace.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

@Injectable()
export class WorkspacesRepository extends BaseRepository<Workspace> {
    constructor(
        @InjectModel(Workspace.name)
        workspaceModel: Model<Workspace>,
    ) {
        super(workspaceModel);
    }
}
