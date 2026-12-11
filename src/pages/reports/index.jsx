import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import { useSalesReport, useBestSellingProducts } from "../../hooks/useReports";

import { getDefaultReportFilters } from "../../utils/reportUtils";

import ReportFilter from "./components/reportFilter";
import ReportSummary from "./components/reportSummary";
import SalesChart from "./components/salesChart";
import PaymentChart from "./components/paymentChart";
import BestSellingProducts from "./components/bestSellingProducts";
import usePermission from "../../hooks/usePermission";
import { PERMISSIONS } from "../../config/permission";

const ReportsPage = () => {
  const { hasPermission } = usePermission();

  const canExportReport = hasPermission(PERMISSIONS.REPORTS_EXPORT);
  const [filters, setFilters] = useState(getDefaultReportFilters);

  const [isExporting, setIsExporting] = useState(false);

  const [exportError, setExportError] = useState("");

  const salesQuery = useSalesReport(filters);

  const productQuery = useBestSellingProducts(filters);

  const report = salesQuery.data;

  const products = productQuery.data ?? [];

  const isLoading = salesQuery.isLoading || productQuery.isLoading;

  const isFetching = salesQuery.isFetching || productQuery.isFetching;

  const isError = salesQuery.isError || productQuery.isError;

  const canExport =
    canExportReport &&
    Boolean(report) &&
    !isLoading &&
    !isFetching &&
    !isError &&
    !isExporting;

  const handleExportExcel = async () => {
    if (!canExport) return;

    try {
      setIsExporting(true);
      setExportError("");

      const { exportExcel } = await import("../../utils/exportExcel");

      await exportExcel({
        report,
        products,
        filters,
      });
    } catch (error) {
      setExportError(error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    if (!canExport) return;

    try {
      setIsExporting(true);
      setExportError("");

      const { exportPDF } = await import("../../utils/exportPDF");

      exportPDF({
        report,
        filters,
      });
    } catch (error) {
      setExportError(error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleRetry = () => {
    salesQuery.refetch();
    productQuery.refetch();
  };

  return (
    <div className="h-full min-w-0 overflow-y-auto p-3 md:p-5">
      <div className="mx-auto max-w-[1600px] space-y-3 md:space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-xl font-semibold md:text-2xl">รายงานการขาย</h1>

          <p className="mt-1 text-sm text-text-secondary">
            สรุปและวิเคราะห์ข้อมูลการขาย
          </p>
        </div>

        {/* Filter */}
        <ReportFilter
          filters={filters}
          onChange={setFilters}
          onExportExcel={handleExportExcel}
          onExportPDF={handleExportPDF}
          disabled={!canExport}
          canExportReport={canExportReport}
        />

        {/* Export Status */}
        {isExporting && (
          <p className="text-sm text-text-secondary">กำลังสร้างไฟล์รายงาน...</p>
        )}

        {exportError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {exportError}
          </p>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="flex min-h-80 flex-col items-center justify-center gap-3">
            <LoaderCircle size={32} className="animate-spin text-primary" />

            <p className="text-sm text-text-secondary">กำลังโหลดรายงาน...</p>
          </div>
        ) : isError ? (
          <div className="flex min-h-80 flex-col items-center justify-center gap-3">
            <p className="text-danger">ไม่สามารถโหลดรายงานได้</p>

            <button
              onClick={handleRetry}
              className="rounded-lg bg-primary px-5 py-2 text-white"
            >
              ลองใหม่
            </button>
          </div>
        ) : report ? (
          <>
            <ReportSummary summary={report.summary} />

            <SalesChart data={report.dailySales} />

            <div className="grid min-w-0 grid-cols-1 gap-3 md:gap-5 xl:grid-cols-2">
              <PaymentChart data={report.paymentMethods} />

              <BestSellingProducts products={products} />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default ReportsPage;
