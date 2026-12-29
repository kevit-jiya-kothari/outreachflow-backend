import {
    IsArray,
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
} from 'class-validator';
import { ContactTag } from '../../common/enums/contact-tag.enum.js';

export class CreateContactDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    @Matches(/^\+?[0-9]{7,15}$/)
    phone: string;

    @IsOptional()
    @IsArray()
    @IsEnum(ContactTag, { each: true })
    tags?: ContactTag[];
}
