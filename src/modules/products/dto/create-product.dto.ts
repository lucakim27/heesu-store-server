import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateProductDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  sellerId?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  categoryId?: string | null;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  price: number;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  brand?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  stock?: number;
}
