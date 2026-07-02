import { ResourceStatus, ResourceType } from '@prisma/client';

export class ListResourcesQuery {
  constructor(
    public readonly page = 1,
    public readonly limit = 20,
    public readonly type?: ResourceType,
    public readonly status?: ResourceStatus,
    public readonly name?: string,
  ) {}
}

export class GetResourceQuery {
  constructor(public readonly id: string) {}
}
