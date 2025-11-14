# HR/Pointage Module - TODO List

## Phase 1: Database Schema ✅
- [ ] Add Workers table (employees)
- [ ] Add Attendance table (pointage records)
- [ ] Add JobPositions table (maçon, ferrailleur, conducteur, etc.)
- [ ] Add PayrollRates table (أجر يومي/ساعي لكل مهنة)
- [ ] Add Payroll table (الرواتب المحسوبة)

## Phase 2: Backend APIs
- [ ] POST /api/hr/workers - Create/update worker
- [ ] GET /api/hr/workers - List all workers
- [ ] POST /api/hr/attendance/import - Import Excel file
- [ ] GET /api/hr/attendance - Get attendance records
- [ ] POST /api/hr/payroll/calculate - Calculate payroll
- [ ] GET /api/hr/payroll/export - Export Excel/PDF report

## Phase 3: Excel Parser
- [ ] Parse Pointage Excel files
- [ ] Extract: Name, Date, Hours, Position, Project
- [ ] Auto-map columns
- [ ] Data validation and cleaning

## Phase 4: Payroll Calculator
- [ ] Calculate daily wages
- [ ] Calculate overtime
- [ ] Calculate deductions
- [ ] Generate salary reports

## Phase 5: Frontend UI
- [ ] HR/Pointage page
- [ ] Upload Excel file interface
- [ ] Workers management table
- [ ] Attendance records display
- [ ] Payroll generation and export

## Phase 6: Reports
- [ ] Daily attendance report
- [ ] Weekly attendance report
- [ ] Monthly payroll report
- [ ] Export to Excel
- [ ] Export to PDF (Arabic + French)
