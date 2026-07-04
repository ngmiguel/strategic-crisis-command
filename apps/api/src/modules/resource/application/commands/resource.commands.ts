import { ResourceStatus, ResourceType } from '@prisma/client';

export class CreateResourceCommand {
  constructor(
    public readonly name: string,
    public readonly type: ResourceType,
    public readonly status?: ResourceStatus,
    public readonly quantity?: number,
    public readonly maxQuantity?: number,
    public readonly unitCost?: number,
  ) {}
}

export class UpdateResourceCommand {
  constructor(
    public readonly id: string,
    public readonly payload: {
      name?: string;
      type?: ResourceType;
      status?: ResourceStatus;
      quantity?: number;
      maxQuantity?: number;
      unitCost?: number;
    },
  ) {}
}

export class AllocateResourceCommand {
  constructor(
    public readonly resourceId: string,
    public readonly crisisId: string,
    public readonly teamId: string | undefined,
    public readonly quantity: number,
  ) {}
}

export class DeallocateResourceCommand {
  constructor(
    public readonly allocationId: string,
    public readonly expectedQuantity?: number,
  ) {}
}
