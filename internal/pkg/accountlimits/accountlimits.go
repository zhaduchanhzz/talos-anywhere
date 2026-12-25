// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.

// Package accountlimits resolves the machine, user and service account limits in effect.
package accountlimits

import (
	"context"
	"fmt"

	"github.com/cosi-project/runtime/pkg/controller"
	"github.com/cosi-project/runtime/pkg/safe"
	"github.com/cosi-project/runtime/pkg/state"

	"github.com/siderolabs/omni/client/api/omni/specs"
	"github.com/siderolabs/omni/client/pkg/omni/resources/omni"
)

// Get returns the limits in effect: the ones set at runtime in the AccountLimits resource, or the given defaults while it does not exist.
//
// It is called on every check, so a change is effective without a restart.
func Get(ctx context.Context, r controller.Reader, defaults *specs.AccountLimitsSpec) (*specs.AccountLimitsSpec, error) {
	limits, err := safe.ReaderGetByID[*omni.AccountLimits](ctx, r, omni.AccountLimitsID)
	if err != nil {
		if state.IsNotFoundError(err) {
			return defaults, nil
		}

		return nil, fmt.Errorf("failed to get account limits: %w", err)
	}

	return limits.TypedSpec().Value, nil
}
