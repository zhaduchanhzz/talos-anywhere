// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.

package accountlimits_test

import (
	"testing"

	"github.com/cosi-project/runtime/pkg/state"
	"github.com/cosi-project/runtime/pkg/state/impl/inmem"
	"github.com/stretchr/testify/require"

	"github.com/siderolabs/omni/client/api/omni/specs"
	"github.com/siderolabs/omni/client/pkg/omni/resources/omni"
	"github.com/siderolabs/omni/internal/pkg/accountlimits"
)

func TestGet(t *testing.T) {
	t.Parallel()

	st := state.WrapCore(inmem.NewState())
	defaults := &specs.AccountLimitsSpec{MaxRegisteredMachines: 1, MaxUsers: 2, MaxServiceAccounts: 3}

	limits, err := accountlimits.Get(t.Context(), st, defaults)
	require.NoError(t, err)
	require.True(t, limits.EqualVT(defaults), "the config applies while no limits are set at runtime")

	res := omni.NewAccountLimits()
	res.TypedSpec().Value.MaxUsers = 10

	require.NoError(t, st.Create(t.Context(), res))

	limits, err = accountlimits.Get(t.Context(), st, defaults)
	require.NoError(t, err)
	require.True(t, limits.EqualVT(&specs.AccountLimitsSpec{MaxUsers: 10}), "a zero set at runtime lifts the limit of the config")

	require.NoError(t, st.Destroy(t.Context(), res.Metadata()))

	limits, err = accountlimits.Get(t.Context(), st, defaults)
	require.NoError(t, err)
	require.True(t, limits.EqualVT(defaults), "destroying the resource goes back to the config")
}
