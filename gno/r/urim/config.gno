package urim

// Deploy-time settings. scripts/set-namespace.sh rewrites both before an
// addpkg to a real network, so the realm links to the right web app.
const (
	// AppOrigin is the web app the gnoweb buttons open.
	AppOrigin = "http://localhost:3000"
	// realmLink is this realm's gnoweb path.
	realmLink = "/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
)
