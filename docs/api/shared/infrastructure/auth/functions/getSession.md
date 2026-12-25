[**@vite-bastion/api**](../../../../README.md)

---

[@vite-bastion/api](../../../../README.md) / [shared/infrastructure/auth](../README.md) / getSession

# Function: getSession()

> **getSession**(`request`): `Promise`\<\{ `session`: \{ `createdAt`: `Date`; `expiresAt`: `Date`; `id`: `string`; `ipAddress?`: `string` \| `null`; `token`: `string`; `updatedAt`: `Date`; `userAgent?`: `string` \| `null`; `userId`: `string`; \}; `user`: \{ `createdAt`: `Date`; `email`: `string`; `emailVerified`: `boolean`; `id`: `string`; `image?`: `string` \| `null`; `name`: `string`; `updatedAt`: `Date`; \}; \} \| `null`\>

Defined in: [apps/api/src/shared/infrastructure/auth.ts:23](https://github.com/SirEriTheRed/vite-plus-bastion/blob/main/apps/api/src/shared/infrastructure/auth.ts#L23)

## Parameters

### request

`FastifyRequest`

## Returns

`Promise`\<\{ `session`: \{ `createdAt`: `Date`; `expiresAt`: `Date`; `id`: `string`; `ipAddress?`: `string` \| `null`; `token`: `string`; `updatedAt`: `Date`; `userAgent?`: `string` \| `null`; `userId`: `string`; \}; `user`: \{ `createdAt`: `Date`; `email`: `string`; `emailVerified`: `boolean`; `id`: `string`; `image?`: `string` \| `null`; `name`: `string`; `updatedAt`: `Date`; \}; \} \| `null`\>
