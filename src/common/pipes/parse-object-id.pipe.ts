import { BadRequestException, Injectable, PipeTransform, Optional, Inject } from '@nestjs/common';
import { Types } from 'mongoose';

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, Types.ObjectId> {
    private readonly errorMessage: string;

    constructor(
        @Optional()
        @Inject('PARSE_OBJECT_ID_ERROR_MESSAGE')
        errorMessage?: string,
    ) {
        this.errorMessage = errorMessage ?? 'Invalid ID';
    }

    transform(value: string): Types.ObjectId {
        if (!value || !Types.ObjectId.isValid(value)) {
            throw new BadRequestException(this.errorMessage);
        }

        return new Types.ObjectId(value);
    }
}
