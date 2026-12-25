// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

package omni

import (
	"github.com/cosi-project/runtime/pkg/resource"
	"github.com/cosi-project/runtime/pkg/resource/meta"
	"github.com/cosi-project/runtime/pkg/resource/protobuf"
	"github.com/cosi-project/runtime/pkg/resource/typed"

	"github.com/siderolabs/omni/client/api/omni/specs"
	"github.com/siderolabs/omni/client/pkg/omni/resources"
)

// NewAccountLimits creates new AccountLimits resource.
func NewAccountLimits() *AccountLimits {
	return typed.NewResource[AccountLimitsSpec, AccountLimitsExtension](
		resource.NewMetadata(resources.DefaultNamespace, AccountLimitsType, AccountLimitsID, resource.VersionUndefined),
		protobuf.NewResourceSpec(&specs.AccountLimitsSpec{}),
	)
}

const (
	// AccountLimitsID is the ID of the AccountLimits resource.
	// tsgen:AccountLimitsID
	AccountLimitsID = resource.ID("account-limits")

	// AccountLimitsType is the type of the AccountLimits resource.
	// tsgen:AccountLimitsType
	AccountLimitsType = resource.Type("AccountLimits.omni.sidero.dev")
)

// AccountLimits holds the machine, user and service account limits set at runtime.
//
// While it does not exist, the limits from the config are in effect.
type AccountLimits = typed.Resource[AccountLimitsSpec, AccountLimitsExtension]

// AccountLimitsSpec wraps specs.AccountLimitsSpec.
type AccountLimitsSpec = protobuf.ResourceSpec[specs.AccountLimitsSpec, *specs.AccountLimitsSpec]

// AccountLimitsExtension provides auxiliary methods for AccountLimits resource.
type AccountLimitsExtension struct{}

// ResourceDefinition implements [typed.Extension] interface.
func (AccountLimitsExtension) ResourceDefinition() meta.ResourceDefinitionSpec {
	return meta.ResourceDefinitionSpec{
		Type:             AccountLimitsType,
		DefaultNamespace: resources.DefaultNamespace,
		Aliases:          []resource.Type{},
		PrintColumns: []meta.PrintColumn{
			{
				Name:     "Machines",
				JSONPath: "{.maxregisteredmachines}",
			},
			{
				Name:     "Users",
				JSONPath: "{.maxusers}",
			},
			{
				Name:     "Service Accounts",
				JSONPath: "{.maxserviceaccounts}",
			},
		},
	}
}
