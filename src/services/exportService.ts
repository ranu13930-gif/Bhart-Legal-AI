import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel, 
  AlignmentType,
  SectionType
} from 'docx';
import { saveAs } from 'file-saver';
import { type LegalAnalysis } from '../types';

export async function exportReportToPDF(analysis: LegalAnalysis, caseType: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFillColor(0, 0, 64); // Dark Blue
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text('BHARAT LEGAL AI', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text('ELITE INTELLIGENCE REPORT - EXECUTION GRADE', pageWidth / 2, 30, { align: 'center' });

  // Metadata
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.text(`Case Type: ${caseType}`, 20, 55);
  doc.text(`Date of Analysis: ${new Date().toLocaleDateString()}`, 20, 62);
  
  // Win Score Box
  doc.setDrawColor(255, 153, 51); // Bharat Orange
  doc.setLineWidth(1);
  doc.roundedRect(20, 75, pageWidth - 40, 40, 5, 5, 'D');
  
  doc.setFontSize(16);
  doc.setTextColor(255, 153, 51);
  doc.text(`WIN PROBABILITY: ${analysis.winScore.total}%`, pageWidth / 2, 90, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  const reasoning = doc.splitTextToSize(analysis.winScore.reasoning, pageWidth - 60);
  doc.text(reasoning, pageWidth / 2, 100, { align: 'center' });

  // Score Table
  const tableData = [
    ['Vector', 'Score', 'Weight'],
    ['Evidence Strength', `${analysis.winScore.evidence}/40`, 'High'],
    ['Law Adherence', `${analysis.winScore.law}/25`, 'Medium'],
    ['Financial Viability', `${analysis.winScore.financial}/20`, 'Medium'],
    ['Opponent Match', `${analysis.winScore.opponent}/15`, 'Low'],
  ];

  autoTable(doc, {
    startY: 125,
    head: [tableData[0]],
    body: tableData.slice(1),
    theme: 'striped',
    headStyles: { fillColor: [0, 0, 64] },
    margin: { left: 20, right: 20 },
  });

  let currentY = (doc as any).lastAutoTable.finalY + 20;

  // Analysis Sections
  const sections = [
    { title: 'LAW MAPPING', content: analysis.lawMapping },
    { title: 'EVIDENCE BLUEPRINT', content: analysis.evidencePlan },
    { title: 'EXECUTION STRATEGY', content: analysis.strategy },
    { title: 'LEGAL NOTICE DRAFT', content: analysis.legalNotice },
  ];

  sections.forEach((section) => {
    if (currentY > 250) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 64);
    doc.text(section.title, 20, currentY);
    doc.setDrawColor(200, 200, 200);
    doc.line(20, currentY + 2, 100, currentY + 2);
    
    currentY += 12;
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    
    const splitContent = doc.splitTextToSize(section.content.replace(/#/g, ''), pageWidth - 40);
    
    // Check for overflow per section lines
    splitContent.forEach((line: string) => {
      if (currentY > 280) {
        doc.addPage();
        currentY = 20;
      }
      doc.text(line, 20, currentY);
      currentY += 5;
    });

    currentY += 15;
  });

  // Footer on all pages
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Bharat Legal AI - Confidential Intelligence Report - Page ${i} of ${pageCount}`, pageWidth / 2, 290, { align: 'center' });
  }

  doc.save(`Full_Intelligence_Report_${new Date().getTime()}.pdf`);
}

/**
 * Service to export legal analysis and notices to PDF and DOCX
 */

export async function exportToPDF(containerId: string, filename: string) {
  const element = document.getElementById(containerId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#000040',
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [canvas.width, canvas.height]
  });

  pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
  pdf.save(`${filename}.pdf`);
}

export async function exportNoticeToPDF(noticeContent: string, caseTitle: string) {
  const pdf = new jsPDF();
  
  pdf.setFontSize(18);
  pdf.text('LEGAL NOTICE', 105, 20, { align: 'center' });
  
  pdf.setFontSize(12);
  pdf.text(`Subject: ${caseTitle}`, 20, 40);
  
  const splitText = pdf.splitTextToSize(noticeContent.replace(/#/g, ''), 170);
  pdf.text(splitText, 20, 60);
  
  pdf.save(`Legal_Notice_${caseTitle}.pdf`);
}

export async function exportToDocx(analysis: LegalAnalysis, caseType: string) {
  const doc = new Document({
    sections: [
      {
        properties: {
          type: SectionType.CONTINUOUS,
        },
        children: [
          new Paragraph({
            text: "BHARAT LEGAL AI - INTELLIGENCE REPORT",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: `Case Type: ${caseType}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          
          new Paragraph({
            text: "WIN ENGINE SCORE",
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Total Win Probability: ${analysis.winScore.total}%`, bold: true }),
            ],
          }),
          new Paragraph({
            text: analysis.winScore.reasoning,
            spacing: { after: 400 },
          }),

          new Paragraph({
            text: "LAW MAPPING",
            heading: HeadingLevel.HEADING_2,
          }),
          ...analysis.lawMapping.split('\n').map(line => new Paragraph({ text: line })),
          
          new Paragraph({
            text: "EVIDENCE BLUEPRINT",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400 },
          }),
          ...analysis.evidencePlan.split('\n').map(line => new Paragraph({ text: line })),

          new Paragraph({
            text: "LEGAL NOTICE DRAFT",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400 },
            pageBreakBefore: true,
          }),
          ...analysis.legalNotice.split('\n').map(line => new Paragraph({ text: line })),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Legal_Intelligence_Report_${caseType}.docx`);
}
