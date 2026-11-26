package hat

import (
	"bytes"
	"crypto/sha256"
	"strconv"
	"testing"
	"time"
)

var t0 = time.Date(2026, 12, 1, 18, 0, 0, 0, time.UTC)

const slipSize = KeySize + 208

func fill(tag string, i, size int) []byte {
	b := make([]byte, size)
	sum := sha256.Sum256([]byte(tag + strconv.Itoa(i)))
	for j := range b {
		b[j] = sum[j%32] ^ byte(j/32)
	}
	return b
}

func seedOf(i int) []byte { return fill("seed", i, KeySize) }

func commitOf(i int) []byte {
	s := sha256.Sum256(seedOf(i))
	return s[:]
}

func opts(rounds int) Options {
	return Options{Rounds: rounds, Slip: slipSize, Step: 10 * time.Minute, JoinWindow: 24 * time.Hour}
}

// newSealing returns a hat of n members that has reached Seal1.
func newSealing(t *testing.T, n, rounds int) *Hat {
	t.Helper()
	h := New(opts(rounds), t0)
	for i := 0; i < n; i++ {
		if _, err := h.Add(fill("box", i, KeySize), commitOf(i), t0); err != nil {
			t.Fatal(err)
		}
	}
	if err := h.Lock(0, t0); err != nil {
		t.Fatal(err)
	}
	for i := 0; i < n; i++ {
		if err := h.Ready(i, seedOf(i), []byte("roster"), t0); err != nil {
			t.Fatal(err)
		}
	}
	if h.Phase() != Seal1 {
		t.Fatalf("want Seal1, got %s", h.Phase())
	}
	return h
}

// sealAll posts a well-sized onion for everyone in the current seal phase.
func sealAll(t *testing.T, h *Hat, round int) {
	t.Helper()
	for i := 0; i < h.Size(); i++ {
		if err := h.Seal(i, fill("onion"+strconv.Itoa(round), i, h.OnionSize(round, 0)), t0); err != nil {
			t.Fatal(err)
		}
	}
}

// honestTurn peels (here: truncates) and reverses the hat contents.
func honestTurn(h *Hat, round int) [][]byte {
	in := h.Contents()
	size := h.OnionSize(round, h.Turn()+1)
	out := make([][]byte, len(in))
	for k, b := range in {
		out[len(in)-1-k] = b[SealOverhead : SealOverhead+size]
	}
	return out
}

func TestPhaseOrder(t *testing.T) {
	order := []Phase{Join, Locked, Seal1, Mix1, Check, Seal2, Mix2, Revealed}
	for k := 0; k+1 < len(order); k++ {
		if !CanMove(order[k], order[k+1], 2) {
			t.Errorf("%s -> %s should be legal", order[k], order[k+1])
		}
		if CanMove(order[k+1], order[k], 2) {
			t.Errorf("%s -> %s should be illegal", order[k+1], order[k])
		}
		if !CanMove(order[k], Voided, 2) {
			t.Errorf("%s -> Voided should be legal", order[k])
		}
	}
	if CanMove(Join, Seal1, 2) || CanMove(Mix1, Seal2, 2) {
		t.Error("skipping a phase should be illegal")
	}
	if CanMove(Voided, Join, 2) || CanMove(Revealed, Join, 2) {
		t.Error("terminal phases have no successor")
	}
	if !CanMove(Check, Revealed, 1) || CanMove(Check, Seal2, 1) {
		t.Error("a one-round hat goes from Check to Revealed")
	}
	if Mix2.String() != "Mix2" || Phase(99).String() != "Unknown" {
		t.Error("phase names")
	}
}

func TestJoinLimits(t *testing.T) {
	h := New(opts(2), t0)
	if _, err := h.Add(make([]byte, 31), commitOf(0), t0); err != ErrSize {
		t.Errorf("short key: got %v", err)
	}
	for i := 0; i < MaxPeople; i++ {
		if _, err := h.Add(fill("box", i, KeySize), commitOf(i), t0); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := h.Add(fill("box", 99, KeySize), commitOf(99), t0); err != ErrFull {
		t.Errorf("31st member: got %v", err)
	}
	h2 := New(opts(2), t0)
	h2.Add(fill("box", 1, KeySize), commitOf(1), t0)
	if _, err := h2.Add(fill("box", 1, KeySize), commitOf(2), t0); err != ErrKeyTaken {
		t.Errorf("same box key twice: got %v", err)
	}
	h2.Add(fill("box", 2, KeySize), commitOf(2), t0)
	if err := h2.Lock(-1, t0); err != ErrTooFew {
		t.Errorf("lock with 2: got %v", err)
	}
	if _, err := h2.Add(fill("box", 3, KeySize), commitOf(3), t0.Add(25*time.Hour)); err != ErrExpired {
		t.Errorf("join after window: got %v", err)
	}
}

func TestReadyNeedsMatchingSeed(t *testing.T) {
	h := New(opts(2), t0)
	for i := 0; i < 3; i++ {
		h.Add(fill("box", i, KeySize), commitOf(i), t0)
	}
	if err := h.Ready(0, seedOf(0), nil, t0); err != ErrPhase {
		t.Errorf("ready before lock: got %v", err)
	}
	h.Lock(-1, t0)
	if err := h.Ready(0, seedOf(1), nil, t0); err != ErrCommit {
		t.Errorf("wrong seed: got %v", err)
	}
	if err := h.Ready(0, seedOf(0), nil, t0); err != nil {
		t.Fatal(err)
	}
	if err := h.Ready(0, seedOf(0), nil, t0); err != ErrDuplicate {
		t.Errorf("ready twice: got %v", err)
	}
	if h.Phase() != Locked || h.Count() != 1 {
		t.Errorf("still waiting for two: %s %d", h.Phase(), h.Count())
	}
}

func TestPickShufflers(t *testing.T) {
	seed := fill("s", 0, 32)
	for n := MinPeople; n <= MaxPeople; n++ {
		for ex := -1; ex < n; ex++ {
			got := PickShufflers(seed, n, ex)
			want := Shufflers
			if n <= 4 {
				want = n
			}
			if len(got) != want {
				t.Fatalf("n=%d: %d shufflers", n, len(got))
			}
			seen := map[int]bool{}
			for _, s := range got {
				if s < 0 || s >= n || seen[s] {
					t.Fatalf("n=%d: bad pick %v", n, got)
				}
				if n > 4 && s == ex {
					t.Fatalf("n=%d: picked the excluded organiser %d", n, ex)
				}
				seen[s] = true
			}
		}
	}
	a := PickShufflers(seed, 10, 0)
	b := PickShufflers(seed, 10, 0)
	c := PickShufflers(fill("s", 1, 32), 10, 0)
	if !sameInts(a, b) {
		t.Error("picking must be deterministic")
	}
	if sameInts(a, c) {
		t.Error("a different seed should (here) pick differently")
	}
}

func sameInts(a, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func TestSeedBindsRoster(t *testing.T) {
	a := newSealing(t, 6, 2)
	h := New(opts(2), t0)
	for i := 0; i < 6; i++ {
		h.Add(fill("box", i, KeySize), commitOf(i), t0)
	}
	h.Lock(0, t0)
	for i := 0; i < 6; i++ {
		h.Ready(i, seedOf(i), []byte("other roster"), t0)
	}
	if bytes.Equal(a.Seed(), h.Seed()) {
		t.Error("the roster digest must change the seed")
	}
}

func TestHappyPathSixPeople(t *testing.T) {
	h := newSealing(t, 6, 2)
	if len(h.Shufflers()) != 3 {
		t.Fatalf("want 3 shufflers, got %v", h.Shufflers())
	}
	for _, s := range h.Shufflers() {
		if s == 0 {
			t.Fatal("organiser must not shuffle in a roster of 6")
		}
	}
	if err := h.Seal(0, make([]byte, 10), t0); err != ErrSize {
		t.Errorf("short onion: got %v", err)
	}
	sealAll(t, h, 1)
	if err := h.Seal(0, fill("x", 0, h.OnionSize(1, 0)), t0); err != ErrPhase {
		t.Errorf("seal after everyone sealed: got %v", err)
	}
	if h.Phase() != Mix1 {
		t.Fatalf("want Mix1, got %s", h.Phase())
	}
	for turn := 0; turn < 3; turn++ {
		if err := h.Mix(h.Expected(), honestTurn(h, 1), t0); err != nil {
			t.Fatal(err)
		}
	}
	if h.Phase() != Check || len(h.Slots()) != 6 {
		t.Fatalf("want Check with 6 slots, got %s %d", h.Phase(), len(h.Slots()))
	}
	for i := 0; i < 6; i++ {
		if err := h.Confirm(i, t0); err != nil {
			t.Fatal(err)
		}
	}
	if h.Phase() != Seal2 {
		t.Fatalf("want Seal2, got %s", h.Phase())
	}
	// Round two: each onion peels down to a slot key followed by a slip.
	for i := 0; i < 6; i++ {
		onion := make([]byte, h.OnionSize(2, 0))
		copy(onion[SealOverhead*3:], h.Slots()[i])
		copy(onion[SealOverhead*3+KeySize:], fill("slip", i, 208))
		if err := h.Seal(i, onion, t0); err != nil {
			t.Fatal(err)
		}
	}
	for turn := 0; turn < 3; turn++ {
		if err := h.Mix(h.Expected(), honestTurn(h, 2), t0); err != nil {
			t.Fatal(err)
		}
	}
	if h.Phase() != Revealed {
		t.Fatalf("want Revealed, got %s (%s)", h.Phase(), h.Reason())
	}
	for k, slip := range h.Slips() {
		if !bytes.Equal(slip, fill("slip", indexOf(h.Slots(), h.Slots()[k]), 208)) {
			t.Fatalf("slip %d not matched to its slot", k)
		}
	}
	for i := 0; i < 6; i++ {
		h.Confirm(i, t0)
	}
	if !h.Completed() {
		t.Error("want completed")
	}
	if err := h.Void(1, "late", t0); err != ErrConfirmed {
		t.Errorf("void after everyone confirmed: got %v", err)
	}
}

func indexOf(list [][]byte, b []byte) int {
	for i, x := range list {
		if bytes.Equal(x, b) {
			return i
		}
	}
	return -1
}

func TestOnlyExpectedShufflerMayMix(t *testing.T) {
	h := newSealing(t, 6, 2)
	sealAll(t, h, 1)
	first := h.Expected()
	for i := 0; i < 6; i++ {
		if i == first {
			continue
		}
		if err := h.Mix(i, honestTurn(h, 1), t0); err != ErrNotYourTurn {
			t.Errorf("member %d mixing out of turn: got %v", i, err)
		}
	}
	if err := h.Mix(0, honestTurn(h, 1), t0); err != ErrNotYourTurn {
		t.Errorf("organiser taking a turn: got %v", err)
	}
	if h.Turn() != 0 || h.Phase() != Mix1 {
		t.Error("rejected turns must change nothing")
	}
	h.Mix(first, honestTurn(h, 1), t0)
	if err := h.Mix(first, honestTurn(h, 1), t0); err != ErrNotYourTurn {
		t.Errorf("same shuffler twice: got %v", err)
	}
}

func TestTamperedMixVoids(t *testing.T) {
	cases := []struct {
		name   string
		mangle func(out [][]byte) [][]byte
		reason string
	}{
		{"dropped slip", func(o [][]byte) [][]byte { return o[1:] }, "Mix1 turn 1: slip count changed from 6 to 5"},
		{"added slip", func(o [][]byte) [][]byte { return append(o, o[0]) }, "Mix1 turn 1: slip count changed from 6 to 7"},
		{"duplicated slip", func(o [][]byte) [][]byte { o[1] = o[0]; return o }, "Mix1 turn 1: a slip is duplicated"},
		{"wrong size", func(o [][]byte) [][]byte { o[2] = o[2][1:]; return o }, "Mix1 turn 1: a slip has the wrong size"},
	}
	for _, c := range cases {
		h := newSealing(t, 6, 2)
		sealAll(t, h, 1)
		if err := h.Mix(h.Expected(), c.mangle(honestTurn(h, 1)), t0); err != nil {
			t.Fatalf("%s: tampering must void, not error: %v", c.name, err)
		}
		if h.Phase() != Voided || h.Reason() != c.reason {
			t.Errorf("%s: got %s %q", c.name, h.Phase(), h.Reason())
		}
	}
}

func TestMix2MisaddressedSlipVoids(t *testing.T) {
	h := newSealing(t, 3, 2)
	sealAll(t, h, 1)
	for h.Phase() == Mix1 {
		h.Mix(h.Expected(), honestTurn(h, 1), t0)
	}
	for i := 0; i < 3; i++ {
		h.Confirm(i, t0)
	}
	for i := 0; i < 3; i++ {
		onion := make([]byte, h.OnionSize(2, 0))
		slot := h.Slots()[i]
		if i == 2 {
			slot = h.Slots()[0] // two slips for slot 0, none for slot 2
		}
		copy(onion[SealOverhead*3:], slot)
		copy(onion[SealOverhead*3+KeySize:], fill("slip", i, 208))
		h.Seal(i, onion, t0)
	}
	for h.Phase() == Mix2 {
		h.Mix(h.Expected(), honestTurn(h, 2), t0)
	}
	if h.Phase() != Voided || h.Reason() != "Mix2 turn 3: a slot got two slips" {
		t.Errorf("got %s %q", h.Phase(), h.Reason())
	}
}

func TestVoidOnlyInCheckOrRevealed(t *testing.T) {
	h := newSealing(t, 3, 2)
	if err := h.Void(0, "x", t0); err != ErrPhase {
		t.Errorf("void in Seal1: got %v", err)
	}
	sealAll(t, h, 1)
	for h.Phase() == Mix1 {
		h.Mix(h.Expected(), honestTurn(h, 1), t0)
	}
	if err := h.Void(5, "x", t0); err != ErrMember {
		t.Errorf("void by stranger: got %v", err)
	}
	if err := h.Void(1, "my slot is missing", t0); err != nil {
		t.Fatal(err)
	}
	if h.Phase() != Voided || h.Reason() != "my slot is missing" {
		t.Errorf("got %s %q", h.Phase(), h.Reason())
	}
	if err := h.Confirm(0, t0); err != ErrPhase {
		t.Errorf("confirm after void: got %v", err)
	}
}

func TestDeadlines(t *testing.T) {
	h := newSealing(t, 3, 2)
	if h.Expire(t0.Add(9 * time.Minute)) {
		t.Error("expired too early")
	}
	late := t0.Add(11 * time.Minute)
	if err := h.Seal(0, fill("o", 0, h.OnionSize(1, 0)), late); err != ErrExpired {
		t.Errorf("seal after deadline: got %v", err)
	}
	if !h.Expire(late) || h.Phase() != Voided {
		t.Fatal("want voided by timeout")
	}
	if h.Reason() != "timed out in Seal1 waiting for 3 phone(s)" {
		t.Errorf("reason %q", h.Reason())
	}
	j := New(opts(2), t0)
	if !j.Expire(t0.Add(25*time.Hour)) || j.Reason() != "timed out in Join (the roster was never locked)" {
		t.Errorf("join timeout: %q", j.Reason())
	}
	// Each shuffle turn gets its own step.
	m := newSealing(t, 6, 2)
	sealAll(t, m, 1)
	m.Mix(m.Expected(), honestTurn(m, 1), t0.Add(9*time.Minute))
	if m.Expire(t0.Add(18 * time.Minute)) {
		t.Error("turn 2 should have its own 10 minutes")
	}
	who := m.Expected()
	if !m.Expire(t0.Add(20*time.Minute)) || m.Reason() != "timed out in Mix1 waiting for shuffler #"+strconv.Itoa(who+1) {
		t.Errorf("mix timeout: %q", m.Reason())
	}
}

func TestCircleIsOneLoop(t *testing.T) {
	for n := MinPeople; n <= MaxPeople; n++ {
		slots := make([][]byte, n)
		for i := range slots {
			slots[i] = fill("slot", i, KeySize)
		}
		c := Circle(fill("seed", n, 32), slots)
		if len(c) != n {
			t.Fatal("circle lost slots")
		}
		// Follow receivers from 0: must visit all n before returning.
		seen := map[int]bool{}
		k := 0
		for step := 0; step < n; step++ {
			if seen[k] {
				t.Fatalf("n=%d: loop shorter than n", n)
			}
			seen[k] = true
			r := Receiver(k, n)
			if r == k || Santa(r, n) != k {
				t.Fatalf("n=%d: bad links at %d", n, k)
			}
			k = r
		}
		if k != 0 {
			t.Fatalf("n=%d: not a single circle", n)
		}
	}
	a := [][]byte{fill("a", 0, 32), fill("a", 1, 32), fill("a", 2, 32)}
	b := [][]byte{a[2], a[0], a[1]}
	ca, cb := Circle([]byte("s"), a), Circle([]byte("s"), b)
	for i := range ca {
		if !bytes.Equal(ca[i], cb[i]) {
			t.Fatal("circle order must not depend on the last shuffler's order")
		}
	}
}

func TestOneRoundHat(t *testing.T) {
	h := newSealing(t, 4, 1)
	if len(h.Shufflers()) != 4 {
		t.Fatalf("a roster of 4 uses everyone, got %v", h.Shufflers())
	}
	sealAll(t, h, 1)
	for h.Phase() == Mix1 {
		h.Mix(h.Expected(), honestTurn(h, 1), t0)
	}
	for i := 0; i < 4; i++ {
		h.Confirm(i, t0)
	}
	if h.Phase() != Revealed {
		t.Errorf("one round ends at Revealed, got %s", h.Phase())
	}
}

func TestFingerprint(t *testing.T) {
	if got := Fingerprint([]byte{0xab, 0x01, 0xff, 0x77}); got != "ab01ff" {
		t.Errorf("got %q", got)
	}
}
