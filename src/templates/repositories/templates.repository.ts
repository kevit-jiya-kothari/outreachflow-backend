import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Template } from '../schemas/template.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

@Injectable()
export class TemplatesRepository extends BaseRepository<Template> {
    constructor(
        @InjectModel(Template.name)
        templateModel: Model<Template>,
    ) {
        super(templateModel);
    }
}
