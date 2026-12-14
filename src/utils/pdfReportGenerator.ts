/**
 * PDF Report Generation Utility
 * Generates PDF reports from analytics data
 */

import jsPDF from 'jspdf';
import { getNumber, getNested } from '@/utils/analyticsUtils';

export interface PDFReportData {
  title: string;
  subtitle?: string;
  generatedAt: string;
  reportType: string;
  reportWindow?: {
    startYear: number;
    endYear: number;
    label: string;
  };
  sections: PDFReportSection[];
  kpis?: Array<{
    label: string;
    value: string | number;
  }>;
}

export interface PDFReportSection {
  title: string;
  content: string;
  data?: Array<Record<string, string | number>>;
}

export function generatePDFReport(reportData: PDFReportData, filename: string): void {
  const doc = new jsPDF();
  let yPosition = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Title
  doc.setFontSize(24);
  doc.setTextColor(0, 72, 255); // Blue color
  doc.text(reportData.title, margin, yPosition);
  yPosition += 12;

  // Subtitle
  if (reportData.subtitle) {
    doc.setFontSize(12);
    doc.setTextColor(128, 128, 128);
    doc.text(reportData.subtitle, margin, yPosition);
    yPosition += 8;
  }

  // Report metadata
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Report Type: ${reportData.reportType}`, margin, yPosition);
  yPosition += 5;
  doc.text(`Generated: ${new Date(reportData.generatedAt).toLocaleString()}`, margin, yPosition);
  yPosition += 5;
  if (reportData.reportWindow) {
    doc.text(`Period: ${reportData.reportWindow.label}`, margin, yPosition);
    yPosition += 5;
  }
  yPosition += 5;

  // KPIs Section
  if (reportData.kpis && reportData.kpis.length > 0) {
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Key Performance Indicators', margin, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    reportData.kpis.forEach((kpi) => {
      const kpiText = `${kpi.label}: ${kpi.value}`;
      doc.text(kpiText, margin + 5, yPosition);
      yPosition += 6;
      
      // Check if we need a new page
      if (yPosition > pageHeight - margin - 30) {
        doc.addPage();
        yPosition = margin;
      }
    });
    yPosition += 5;
  }

  // Sections
  reportData.sections.forEach((section) => {
    // Section title
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(section.title, margin, yPosition);
    yPosition += 8;

    // Section content
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    
    const lines = doc.splitTextToSize(section.content, contentWidth);
    lines.forEach((line: string) => {
      doc.text(line, margin + 5, yPosition);
      yPosition += 5;

      // Check if we need a new page
      if (yPosition > pageHeight - margin - 30) {
        doc.addPage();
        yPosition = margin;
      }
    });

    // Section data table
    if (section.data && section.data.length > 0) {
      yPosition += 3;

      // Generate table data
      const headers = Object.keys(section.data[0]);
      const tableData = section.data.map((row) =>
        headers.map((header) => {
          const value = row[header];
          return typeof value === 'number' ? value.toFixed(2) : String(value);
        })
      );

      // Add table using autoTable if available, or simple text-based table
      const tableStartY = yPosition;
      const cellWidth = contentWidth / headers.length;

      // Table headers
      doc.setFontSize(9);
      doc.setTextColor(0, 72, 255);
      let x = margin;
      headers.forEach((header) => {
        doc.text(header, x + 2, yPosition, { maxWidth: cellWidth - 2 });
        x += cellWidth;
      });
      yPosition += 5;

      // Add horizontal line
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPosition - 1, pageWidth - margin, yPosition - 1);

      // Table data
      doc.setTextColor(0, 0, 0);
      tableData.forEach((row) => {
        x = margin;
        row.forEach((cell) => {
          doc.text(cell, x + 2, yPosition, { maxWidth: cellWidth - 2 });
          x += cellWidth;
        });
        yPosition += 4;

        // Check if we need a new page
        if (yPosition > pageHeight - margin - 30) {
          doc.addPage();
          yPosition = margin;
        }
      });

      yPosition += 5;
    }

    yPosition += 5;
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `Page ${doc.internal.pages.length - 1}`,
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  // Save the PDF
  doc.save(filename);
}

export function generateReportFromAnalytics(
  analyticsData: any,
  reportType: string,
  reportRange: { startYear: number; endYear: number; label: string },
  filename: string,
): void {
  const sections: PDFReportSection[] = [];

  // Overview section
  sections.push({
    title: 'Executive Summary',
    content: `This report provides a comprehensive analysis of system performance and user engagement for the period ${reportRange.label}. The data includes all key metrics related to user interactions, system health, and safety protocols.`,
  });

  // Activity section
  if (reportType === 'activity' || reportType === 'overview' || reportType === 'full') {
    const totalEngagements = (analyticsData.trends || []).reduce(
      (sum: number, item: any) => sum + (item.engagements ?? item.engagement_count ?? 0),
      0
    );
    const totalMessages = (analyticsData.trends || []).reduce(
      (sum: number, item: any) => sum + (item.totalMessages ?? item.total_messages ?? 0),
      0
    );

    sections.push({
      title: 'User Activity',
      content: `During the reporting period, the system processed ${totalEngagements} user engagements with a total of ${totalMessages} messages exchanged. The platform demonstrated consistent engagement patterns with growing user retention rates.`,
        data: (analyticsData.trends || []).slice(0, 7).map((trend: any) => ({
        Date: trend.date,
        Engagements: trend.engagements ?? trend.engagement_count ?? 0,
        Users: trend.uniqueUsers ?? trend.unique_users ?? 0,
        Messages: trend.totalMessages ?? trend.total_messages ?? 0,
        Satisfaction: String((trend.satisfactionAverage ?? trend.satisfaction_average ?? 0).toFixed ? (trend.satisfactionAverage ?? trend.satisfaction_average ?? 0).toFixed(2) : Number(trend.satisfactionAverage ?? trend.satisfaction_average ?? 0).toFixed(2)),
      })),
    });
  }

  // Demographics section
  if (reportType === 'demographics' || reportType === 'overview' || reportType === 'full') {
    const demoObj = (analyticsData?.demographics || {}) as Record<string, any>;
    const ageRangeMap = (getNested<Record<string, any>>(demoObj, 'ageRange', 'age_range') || {}) as Record<string, any>;
    const totalActive = getNumber(demoObj, 'totalActiveUsers', 'total_active_users') || 1;
    sections.push({
      title: 'User Demographics',
      content: `User base analysis shows diverse demographic distribution. The system serves users across multiple age ranges and geographic regions, with strong representation from key demographic segments.`,
      data: Object.entries(ageRangeMap)
        .slice(0, 5)
        .map(([ageRange, rawTotal]) => {
          const count = typeof rawTotal === 'object' && rawTotal !== null
            ? Number(rawTotal.count ?? rawTotal.value ?? 0)
            : Number(rawTotal ?? 0);
          const safeCount = Number.isFinite(count) ? count : 0;
          return {
            Category: ageRange,
            Users: safeCount,
            Percentage: `${Math.round((safeCount / totalActive) * 100)}%`,
          };
        }),
    });
  }

  // Safety section
  if (reportType === 'safety' || reportType === 'overview' || reportType === 'full') {
    const safetyObj = (analyticsData?.safety || analyticsData?.safetyMetrics || {}) as Record<string, any>;
    const totalSafetyEvents =
      (getNumber(safetyObj, 'panicExitsTotal', 'panic_exits_total', 'panic_exits') || 0) +
      (getNumber(safetyObj, 'crisisInterventionsTriggered', 'crisis_interventions_triggered', 'crisis_interventions') || 0);

    sections.push({
      title: 'Safety & Incidents',
      content: `The platform recorded ${totalSafetyEvents} safety-related events requiring intervention. All incidents were handled according to established safety protocols with appropriate escalations and follow-ups.`,
      data: [
        { Metric: 'Panic Exits', Value: getNumber(safetyObj, 'panicExitsTotal', 'panic_exits_total', 'panic_exits') },
        { Metric: 'Crisis Interventions', Value: getNumber(safetyObj, 'crisisInterventionsTriggered', 'crisis_interventions_triggered', 'crisis_interventions') },
        { Metric: 'Escalated Risks', Value: getNumber(safetyObj, 'risksEscalatedToHuman', 'risks_escalated_to_human') },
        { Metric: 'Followed Up', Value: getNumber(safetyObj, 'concernedUsersFollowedUp', 'concerned_users_followed_up') },
      ],
    });
  }

  // Performance section
  if (reportType === 'performance' || reportType === 'overview' || reportType === 'full') {
    const perfObj = (analyticsData?.performance || {}) as Record<string, any>;
    sections.push({
      title: 'System Performance',
      content: `System performance metrics indicate stable and reliable operations.`,
      data: [
        { Metric: 'Response Time', Value: `${getNumber(perfObj, 'avgResponseTime', 'avg_response_time_ms', 'response_time_ms')} ms` },
        { Metric: 'System Uptime', Value: `${getNumber(perfObj, 'systemUptime', 'system_uptime_percent', 'uptime_percent')}%` },
        { Metric: 'Success Rate', Value: `${getNumber(perfObj, 'messageProcessingSuccess', 'message_processing_success_percent', 'success_rate')}%` },
        { Metric: 'Total Errors', Value: getNumber(perfObj, 'crashesOrErrors', 'crashes_or_errors') },
      ],
    });
  }

  // Generate KPIs
  const kpis = [];
  const demoKpiObj = (analyticsData?.demographics || {}) as Record<string, any>;
  const summaryKpiObj = (analyticsData?.summary || {}) as Record<string, any>;
  if (getNumber(demoKpiObj, 'totalActiveUsers', 'total_active_users') > 0) {
    kpis.push({ label: 'Active Users', value: getNumber(demoKpiObj, 'totalActiveUsers', 'total_active_users') });
  }
  if (getNumber(summaryKpiObj, 'conversations_in_period', 'conversationsInPeriod') > 0) {
    kpis.push({ label: 'Total Engagements', value: getNumber(summaryKpiObj, 'conversations_in_period', 'conversationsInPeriod') });
  }
  if (getNumber(analyticsData?.performance, 'systemUptime', 'system_uptime_percent') > 0) {
    kpis.push({ label: 'System Uptime', value: `${getNumber(analyticsData?.performance, 'systemUptime', 'system_uptime_percent')}%` });
  }

  generatePDFReport(
    {
      title: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`,
      subtitle: `Comprehensive system and user analytics report for ${reportRange.label}`,
      generatedAt: new Date().toISOString(),
      reportType,
      reportWindow: reportRange,
      sections,
      kpis,
    },
    filename
  );
}
