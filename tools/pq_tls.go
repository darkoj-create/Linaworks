// Non-invasive TLS verification of the public LinaWorks endpoints.
// Requires Go 1.24+; no third-party packages.
package main

import (
	"crypto/tls"
	"fmt"
	"net"
	"os"
	"time"
)

func probe(host string, group tls.CurveID, label string) bool {
	dialer := &net.Dialer{Timeout: 15 * time.Second}
	config := &tls.Config{
		ServerName: host,
		MinVersion: tls.VersionTLS13,
		MaxVersion: tls.VersionTLS13,
		CurvePreferences: []tls.CurveID{group},
		SessionTicketsDisabled: true,
	}
	conn, err := tls.DialWithDialer(dialer, "tcp", net.JoinHostPort(host, "443"), config)
	if err != nil {
		fmt.Printf("FAIL %s %s: %v\n", host, label, err)
		return false
	}
	defer conn.Close()
	state := conn.ConnectionState()
	if !state.HandshakeComplete || state.DidResume || state.Version != tls.VersionTLS13 || len(state.VerifiedChains) == 0 {
		fmt.Printf("FAIL %s %s: fresh verified TLS 1.3 session required\n", host, label)
		return false
	}
	fmt.Printf("PASS %s %s TLS 1.3; cipher=%s; certificate verified\n", host, label, tls.CipherSuiteName(state.CipherSuite))
	return true
}

func main() {
	fmt.Println("Lina Shield TLS evidence:", time.Now().UTC().Format(time.RFC3339))
	ok := true
	for _, host := range []string{"lina-works.eu", "www.lina-works.eu"} {
		classic := probe(host, tls.X25519, "classical X25519")
		hybrid := probe(host, tls.X25519MLKEM768, "hybrid X25519MLKEM768 (no fallback)")
		ok = classic && hybrid && ok
	}
	if !ok {
		os.Exit(1)
	}
}
