// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { createResourceGetHandler, createWatchStreamHandler } from '@mocks/helpers'

import type { Resource } from '@/api/grpc'
import type { IdentityStatusSpec } from '@/api/omni/specs/auth.pb'
import type {
  AccountLimitsSpec,
  FeaturesConfigSpec,
  MachineStatusMetricsSpec,
} from '@/api/omni/specs/omni.pb'
import type { PermissionsSpec } from '@/api/omni/specs/virtual.pb'
import {
  AccountLimitsID,
  AccountLimitsType,
  DefaultNamespace,
  EphemeralNamespace,
  FeaturesConfigID,
  FeaturesConfigType,
  IdentityStatusType,
  LabelIdentityTypeServiceAccount,
  MachineStatusMetricsID,
  MachineStatusMetricsType,
  PermissionsID,
  PermissionsType,
  VirtualNamespace,
} from '@/api/resources'

interface Options {
  /** The limits set in the UI, none when only the config has them. */
  limits?: AccountLimitsSpec
  configLimits?: AccountLimitsSpec
  canManageUsers?: boolean
  machines?: number
  users?: number
  serviceAccounts?: number
}

export function limitsHandlers({
  limits,
  configLimits = {},
  canManageUsers = true,
  machines = 12,
  users = 5,
  serviceAccounts = 3,
}: Options = {}) {
  const identity: Resource<IdentityStatusSpec> = {
    metadata: {
      namespace: EphemeralNamespace,
      type: IdentityStatusType,
      id: 'user@example.com',
    },
    spec: {},
  }

  return [
    createResourceGetHandler<PermissionsSpec>({
      expectedOptions: { type: PermissionsType },
      resources: [
        {
          metadata: { namespace: VirtualNamespace, type: PermissionsType, id: PermissionsID },
          spec: { can_manage_users: canManageUsers },
        },
      ],
    }),
    createWatchStreamHandler<AccountLimitsSpec>({
      expectedOptions: { type: AccountLimitsType, id: AccountLimitsID },
      initialResources: limits
        ? [
            {
              metadata: {
                namespace: DefaultNamespace,
                type: AccountLimitsType,
                id: AccountLimitsID,
                version: '3',
              },
              spec: limits,
            },
          ]
        : [],
    }).handler,
    createWatchStreamHandler<FeaturesConfigSpec>({
      expectedOptions: { type: FeaturesConfigType, id: FeaturesConfigID },
      initialResources: [
        {
          metadata: {
            namespace: DefaultNamespace,
            type: FeaturesConfigType,
            id: FeaturesConfigID,
          },
          spec: { default_account_limits: configLimits },
        },
      ],
    }).handler,
    createWatchStreamHandler<MachineStatusMetricsSpec>({
      expectedOptions: { type: MachineStatusMetricsType, id: MachineStatusMetricsID },
      initialResources: [
        {
          metadata: {
            namespace: EphemeralNamespace,
            type: MachineStatusMetricsType,
            id: MachineStatusMetricsID,
          },
          spec: { registered_machines_count: machines },
        },
      ],
    }).handler,
    createWatchStreamHandler<IdentityStatusSpec>({
      expectedOptions: {
        type: IdentityStatusType,
        selectors: { [`!${LabelIdentityTypeServiceAccount}`]: undefined },
      } as object,
      initialResources: [identity],
      totalResults: users,
    }).handler,
    createWatchStreamHandler<IdentityStatusSpec>({
      expectedOptions: {
        type: IdentityStatusType,
        selectors: { [LabelIdentityTypeServiceAccount]: undefined },
      } as object,
      initialResources: [identity],
      totalResults: serviceAccounts,
    }).handler,
  ]
}
