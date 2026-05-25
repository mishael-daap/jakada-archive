# Post-Dispatch Code Review Spec

## Review Name
Post-Dispatch Code Review & Refactor

## Goal
Remove unused routes, tables, and dead code. Review architecture for consistency and improvements. Clean up after completing the Responder Dispatch feature.

## Scope

### Repositories
- `jakada-server/` - FastAPI backend
- `jakada-mobile-interface/` - React + Capacitor mobile app
- `jakada-operator-interface/` - React web dashboard

### Categories
1. **Routes/Endpoints** - Identify unused or redundant API routes
2. **Database Tables** - Verify which tables are actually being used
3. **Dead Code** - Unused functions, components, hooks, utilities
4. **Architecture** - Consistency in error handling, patterns, structure
5. **Error Messages** - Standardize error handling and user-facing messages

## Known Issues
- `dispatches` table suspected to be unused (superseded by `operations` table)

## Success Criteria
- All unused code removed
- Database schema cleaned up
- Consistent error handling across all repos
- Architecture patterns documented and aligned
