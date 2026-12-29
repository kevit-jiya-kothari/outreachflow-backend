import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { Contact } from '../schemas/contact.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';
import { ContactTag } from '../../common/enums/contact-tag.enum.js';

export interface CreateContactData {
    name: string;
    email: string;
    phone: string;
    tags?: ContactTag[];
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}

@Injectable()
export class ContactsRepository extends BaseRepository<Contact> {
    constructor(
        @InjectModel(Contact.name)
        contactModel: Model<Contact>,
    ) {
        super(contactModel);
    }

    async findByWorkspaceAndTags(
        workspaceId: Types.ObjectId,
        tags: ContactTag[],
    ): Promise<HydratedDocument<Contact>[]> {
        return this.model
            .find({
                workspaceId,
                tags: { $in: tags },
            })
            .exec();
    }
}
