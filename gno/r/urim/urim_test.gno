package urim

import (
	"strings"
	"testing"

	"gno.land/p/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/hat"
)

// The phones build the same bytes in web/lib/protocol.ts; this pins the format.
func TestMessageFormat(t *testing.T) {
	got := string(Message(7, hat.Seal2, 42, "seal", "QUJD"))
	// sha256("seal\nQUJD")
	want := "urim/v1\n7\nSeal2\nb42d64b3d6564b2ad3b26af2fbc3cd4ec4009f8e2b8afb0057dc8a987f267010\n42"
	if got != want {
		t.Fatalf("got %q, want %q", got, want)
	}
	// Same fields, different action: different message, so no cross-function replay.
	if string(Message(7, hat.Seal2, 42, "mix", "QUJD")) == got {
		t.Error("action name must be part of the signed payload")
	}
}

func TestNames(t *testing.T) {
	for _, ok := range []string{"Ada", "Tomás", "Mary-Jane O'Neil", "Zoë 2", "李雷"} {
		if msg := panics(func() { checkName(ok) }); msg != "" {
			t.Errorf("%q should be allowed: %s", ok, msg)
		}
	}
	for _, bad := range []string{"", " Ada", "Ada ", "<b>", "a*b", "[x](y)", "line\nbreak", strings.Repeat("a", 41)} {
		if panics(func() { checkName(bad) }) == "" {
			t.Errorf("%q should be refused", bad)
		}
	}
}

func TestEscape(t *testing.T) {
	if got := esc("[click](javascript:x) *hi* #1 |x|"); got != `\[click\]\(javascript\:x\) \*hi\* \#1 \|x\|` {
		t.Errorf("got %s", got)
	}
}

func TestEncodings(t *testing.T) {
	if msg := panics(func() { mustHex("k", "AB"+strings.Repeat("0", 62), 32) }); msg == "" {
		t.Error("uppercase hex must be refused, so one key has one spelling")
	}
	if msg := panics(func() { mustB64("x", "QUJD") }); msg != "" {
		t.Error(msg)
	}
	if panics(func() { mustB64("x", "QUJ") }) == "" || panics(func() { mustB64("x", "QUJ=") }) == "" {
		t.Error("non-canonical base64 must be refused")
	}
	if panics(func() { splitB64("QUJD,QUJD,QUJD", 1) }) == "" {
		t.Error("more than n+1 mix items must be refused before decoding")
	}
}

func panics(f func()) (msg string) {
	defer func() {
		if r := recover(); r != nil {
			msg = "panic"
			if s, ok := r.(string); ok {
				msg = s
			}
		}
	}()
	f()
	return ""
}
