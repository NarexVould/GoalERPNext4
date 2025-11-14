import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Users, ClipboardList, DollarSign, Download, Plus, FileSpreadsheet, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

export default function HR() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isWorkerDialogOpen, setIsWorkerDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("workers");

  // Fetch workers
  const { data: workers = [], isLoading: workersLoading } = useQuery({
    queryKey: ['/api/hr/workers'],
  });

  // Fetch job positions
  const { data: jobPositions = [] } = useQuery({
    queryKey: ['/api/hr/job-positions'],
  });

  // Fetch attendance
  const { data: attendance = [] } = useQuery({
    queryKey: ['/api/hr/attendance'],
  });

  // Fetch payroll
  const { data: payroll = [] } = useQuery({
    queryKey: ['/api/hr/payroll'],
  });

  // Add worker mutation
  const addWorkerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/hr/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add worker');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/workers'] });
      setIsWorkerDialogOpen(false);
      toast({
        title: t('hr.success'),
        description: t('hr.workerAddedSuccessfully'),
      });
    },
  });

  // Upload Excel mutation
  const uploadExcelMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/hr/attendance/import', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to import attendance');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/attendance'] });
      toast({
        title: t('hr.success'),
        description: `${data.imported} ${t('recordsImported')}`,
      });
      setSelectedFile(null);
    },
  });

  // Calculate payroll mutation
  const calculatePayrollMutation = useMutation({
    mutationFn: async (params: any) => {
      const response = await fetch('/api/hr/payroll/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!response.ok) throw new Error('Failed to calculate payroll');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/payroll'] });
      toast({
        title: t('hr.success'),
        description: t('payrollCalculated'),
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadExcel = () => {
    if (selectedFile) {
      uploadExcelMutation.mutate(selectedFile);
    }
  };

  const handleExportPayroll = async () => {
    try {
      const response = await fetch('/api/hr/payroll/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payroll-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: t('error'),
        description: t('exportFailed'),
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{t('hr.hrManagement')}</h1>
          <p className="text-muted-foreground">{t('hr.manageWorkersAttendancePayroll')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.totalWorkers')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workers.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.activeWorkers')}</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workers.filter((w: any) => w.isActive).length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.attendanceRecords')}</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendance.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.payrollRecords')}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payroll.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="workers">{t('hr.workers')}</TabsTrigger>
          <TabsTrigger value="attendance">{t('hr.attendance')}</TabsTrigger>
          <TabsTrigger value="pointage">{t('hr.pointage')}</TabsTrigger>
          <TabsTrigger value="payroll">{t('hr.payroll')}</TabsTrigger>
        </TabsList>

        <TabsContent value="workers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.workersList')}</CardTitle>
                  <CardDescription>{t('hr.manageWorkersInfo')}</CardDescription>
                </div>
                <Dialog open={isWorkerDialogOpen} onOpenChange={setIsWorkerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      {t('hr.addWorker')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('hr.addNewWorker')}</DialogTitle>
                      <DialogDescription>{t('hr.enterWorkerDetails')}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      addWorkerMutation.mutate(Object.fromEntries(formData));
                    }}>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="firstName" className="text-right">{t('hr.firstName')}</Label>
                          <Input id="firstName" name="firstName" className="col-span-3" required />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="lastName" className="text-right">{t('hr.lastName')}</Label>
                          <Input id="lastName" name="lastName" className="col-span-3" required />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="phone" className="text-right">{t('hr.phone')}</Label>
                          <Input id="phone" name="phone" type="tel" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="nationalId" className="text-right">{t('hr.nationalId')}</Label>
                          <Input id="nationalId" name="nationalId" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="jobPositionId" className="text-right">{t('hr.position')}</Label>
                          <Select name="jobPositionId">
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder={t('hr.selectPosition')} />
                            </SelectTrigger>
                            <SelectContent>
                              {jobPositions.map((pos: any) => (
                                <SelectItem key={pos.id} value={pos.id.toString()}>
                                  {pos.nameAr || pos.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={addWorkerMutation.isPending}>
                          {addWorkerMutation.isPending ? t('saving') : t('save')}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.name')}</TableHead>
                    <TableHead>{t('hr.position')}</TableHead>
                    <TableHead>{t('hr.phone')}</TableHead>
                    <TableHead>{t('hr.nationalId')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workersLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">{t('hr.loading')}</TableCell>
                    </TableRow>
                  ) : workers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">{t('hr.noWorkersFound')}</TableCell>
                    </TableRow>
                  ) : (
                    workers.map((worker: any) => (
                      <TableRow key={worker.id}>
                        <TableCell>{worker.firstName} {worker.lastName}</TableCell>
                        <TableCell>{worker.jobPosition?.nameAr || worker.jobPosition?.name || '-'}</TableCell>
                        <TableCell>{worker.phone || '-'}</TableCell>
                        <TableCell>{worker.nationalId || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={worker.isActive ? "default" : "secondary"}>
                            {worker.isActive ? t('hr.active') : t('hr.inactive')}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.attendanceRecords')}</CardTitle>
                  <CardDescription>{t('hr.importExcelAttendance')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    className="max-w-xs"
                  />
                  <Button
                    onClick={handleUploadExcel}
                    disabled={!selectedFile || uploadExcelMutation.isPending}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {uploadExcelMutation.isPending ? t('hr.uploading') : t('hr.import')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.worker')}</TableHead>
                    <TableHead>{t('hr.date')}</TableHead>
                    <TableHead>{t('hr.timeIn')}</TableHead>
                    <TableHead>{t('hr.timeOut')}</TableHead>
                    <TableHead>{t('hr.hoursWorked')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">{t('hr.noAttendanceRecords')}</TableCell>
                    </TableRow>
                  ) : (
                    attendance.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.worker?.firstName} {record.worker?.lastName}</TableCell>
                        <TableCell>{new Date(record.attendanceDate).toLocaleDateString()}</TableCell>
                        <TableCell>{record.timeIn ? new Date(record.timeIn).toLocaleTimeString() : '-'}</TableCell>
                        <TableCell>{record.timeOut ? new Date(record.timeOut).toLocaleTimeString() : '-'}</TableCell>
                        <TableCell>{record.hoursWorked || '0'} h</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'present' ? "default" : "secondary"}>
                            {t(record.status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pointage" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.pointage')}</CardTitle>
                  <CardDescription>Monthly timesheet tracking with daily hours and salary calculations</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Calendar className="mr-2 h-4 w-4" />
                    Select Month
                  </Button>
                  <Button>
                    <Download className="mr-2 h-4 w-4" />
                    Export PDF
                  </Button>
                  <Button variant="outline">
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Export Excel
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="text-center text-muted-foreground py-8">
                  <ClipboardList className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p className="text-lg font-medium">Pointage Timesheet Grid</p>
                  <p className="text-sm mt-2">Monthly employee attendance tracking grid will appear here</p>
                  <p className="text-xs mt-2 text-muted-foreground">
                    Features: Employee details, daily hours matrix, totals, and salary calculations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.payrollRecords')}</CardTitle>
                  <CardDescription>{t('hr.calculateAndExportPayroll')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => calculatePayrollMutation.mutate({})}
                    disabled={calculatePayrollMutation.isPending}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {calculatePayrollMutation.isPending ? t('hr.calculating') : t('hr.calculatePayroll')}
                  </Button>
                  <Button onClick={handleExportPayroll}>
                    <Download className="mr-2 h-4 w-4" />
                    {t('hr.exportExcel')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.worker')}</TableHead>
                    <TableHead>{t('hr.period')}</TableHead>
                    <TableHead>{t('hr.totalDays')}</TableHead>
                    <TableHead>{t('hr.totalHours')}</TableHead>
                    <TableHead>{t('hr.basicSalary')}</TableHead>
                    <TableHead>{t('hr.overtimePay')}</TableHead>
                    <TableHead>{t('hr.netSalary')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payroll.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center">{t('hr.noPayrollRecords')}</TableCell>
                    </TableRow>
                  ) : (
                    payroll.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.worker?.firstName} {record.worker?.lastName}</TableCell>
                        <TableCell>
                          {new Date(record.periodStart).toLocaleDateString()} - {new Date(record.periodEnd).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{record.totalDays}</TableCell>
                        <TableCell>{record.totalHours}</TableCell>
                        <TableCell>{record.basicSalary} MAD</TableCell>
                        <TableCell>{record.overtimePay} MAD</TableCell>
                        <TableCell className="font-bold">{record.netSalary} MAD</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'paid' ? "default" : "secondary"}>
                            {t(record.status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
