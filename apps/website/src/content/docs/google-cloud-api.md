---
title: google-cloud-api
description: Error classes for the codes of google.rpc.Status.
---

Error classes and types that follow the [Google Cloud API error model](https://cloud.google.com/apis/design/errors).

```sh
npm install google-cloud-api
```

The package is ES module only and declares Node.js `^20.19.0 || >=22.12.0`.

## Error classes

```text
new NotFound(options?: {
  message?: string
  details?: rpc.Detail[]
  cause?: Error
  ssf?: Function
})
```

Each class is a `GoogleCloudApiError`, a [`ModuleError`](/iso-error/reference/#moduleerror) with a `code` and `details`.

| Class | `code` | Message when you give none |
| --- | --- | --- |
| `Cancelled` | 1 | `Request cancelled by the client.` |
| `UnknownError` | 2 | `Unknown error` |
| `InvalidArgument` | 3 | from a `BadRequest` detail, else `Invalid Argument` |
| `DeadlineExceeded` | 4 | `Deadline Exceeded` |
| `NotFound` | 5 | built from `ResourceInfo` details |
| `AlreadyExists` | 6 | built from `ResourceInfo` details |
| `PermissionDenied` | 7 | from a `PermissionInfo` detail, else empty |
| `ResourceExhausted` | 8 | from a `QuotaFailure` detail, else `Resource Exhausted` |
| `FailedPrecondition` | 9 | from a `PreconditionFailure` detail, else `Failed Precondition` |
| `Aborted` | 10 | from a `ResourceInfo` detail, else empty |
| `OutOfRange` | 11 | from a `BadRequest` detail, else `Our of range` |
| `Unimplemented` | 11 | from a `MethodInfo` detail, which is required |
| `InternalError` | 13 | `Internal Error` |
| `Unavailable` | 14 | `Unavailable` |
| `DataLoss` | 15 | `Data loss` |
| `Unauthenticated` | 16 | `Invalid authentication credentials.` |

With more than one violation, the message is `Multiple violations, please see details.`
Leave `message` out to get the default: passing `message: undefined` gives an empty message.

```ts
import { GoogleCloudApiError, NotFound } from 'google-cloud-api'

const error = new NotFound({
	details: [
		{
			'@type': 'type.googleapis.com/google.rpc.ResourceInfo',
			resource_type: 'user',
			resource_name: '42',
			owner: 'acme',
			description: ''
		}
	]
})

console.log(error.code) // => 5
console.log(error.message) // => "Resource 'user: acme/42' not found."
console.log(error instanceof GoogleCloudApiError) // => true
console.log(new NotFound().message) // => "Resource '' not found."
```

Two classes differ from the `google.rpc` model. `Unimplemented` has code 11, where `google.rpc.Code.UNIMPLEMENTED` is 12.
Creating it without a `MethodInfo` detail throws, even if you pass a message.

```ts
import { Unimplemented } from 'google-cloud-api'

const error = new Unimplemented({ details: [{ '@type': 'google-cloud-api/MethodInfo', method_name: 'export' }] })

console.log(error.code) // => 11
console.log(error.message) // => "Method 'export' not implemented."

new Unimplemented({ message: 'later' }) // => throws TypeError
```

`GoogleCloudApiError` itself takes a required options object with a `code`.

```ts
import { GoogleCloudApiError } from 'google-cloud-api'

const error = new GoogleCloudApiError({ code: 12, message: 'not built yet' })

console.log(error.code) // => 12
console.log(error.name) // => 'GoogleCloudApiError'
```

## toRpcStatus

```text
error.toRpcStatus(): rpc.Status
```

Returns `{ code, status, message, details }`. To your details it adds a `DebugInfo` with the stack entries and a `CauseInfo` with the cause chain.

```ts
import { InternalError } from 'google-cloud-api'

const status = new InternalError({ cause: new Error('disk full') }).toRpcStatus()

console.log(status.code) // => 13
console.log(status.status) // => 'INTERNAL'
console.log(status.details.map((d) => d['@type'])) // => [ 'type.googleapis.com/google.rpc.DebugInfo', 'google-cloud-api/CauseInfo' ]
```

Because of the `DebugInfo`, remove that detail before you send the status outside your team.
The [plugin](/iso-error/iso-error-google-cloud-api/) removes it for you.

## getCauseInfo

```text
getCauseInfo(error: Error): rpc.CauseInfo
```

Returns the error and its causes as `name: message` entries, without stack traces.
A `GoogleCloudApiError` that has a cause also reports its `module`.

```ts
import { getCauseInfo } from 'google-cloud-api'

const info = getCauseInfo(new Error('save failed', { cause: new Error('disk full') }))

console.log(info.message) // => 'Error: save failed'
console.log(info.causes) // => [ { message: 'Error: disk full' } ]
```

## rpc

The `rpc` namespace holds the `google.rpc` types and these functions:

```text
rpc.isStatus(input: any): input is rpc.Status
rpc.statusToError(status: rpc.Status): GoogleCloudApiError
rpc.codeName(code: number): string
rpc.codeToHttpStatus(code: number): number
rpc.Code   // enum of the codes
```

```ts
import { rpc } from 'google-cloud-api'

const status = { code: 14, status: 'UNAVILABLE', message: 'try again', details: [] }

console.log(rpc.isStatus(status)) // => true
console.log(rpc.statusToError(status).name) // => 'Unavailable'
console.log(rpc.codeName(5)) // => 'NOT_FOUND'
console.log(rpc.codeName(99)) // => ''
console.log(rpc.codeToHttpStatus(5)) // => 404
console.log(rpc.codeToHttpStatus(99)) // => 500
console.log(rpc.Code.PERMISSION_DENIED) // => 7
```

- The name of code 14 is spelled `UNAVILABLE`, in `rpc.Code` and in `codeName`.
- `isStatus` checks `code`, `message` and `details`, not `status`. It throws a `TypeError` for `null`.
- `statusToError` returns a `GoogleCloudApiError` for code 0 or an unknown code. For code 12 it builds an `Unimplemented`, so it throws without a `MethodInfo` detail.
