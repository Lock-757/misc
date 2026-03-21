"""
PDF Export System - Generate beautiful PDF reports
"""

import io
from datetime import datetime, timezone
from typing import Dict, Any, List
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Image, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT


class PDFExporter:
    """Generate PDF reports for research, progress, and insights"""
    
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._setup_custom_styles()
    
    def _setup_custom_styles(self):
        """Create custom paragraph styles"""
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            spaceAfter=30,
            textColor=colors.HexColor('#7C3AED'),
            alignment=TA_CENTER
        ))
        
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading2'],
            fontSize=16,
            spaceBefore=20,
            spaceAfter=10,
            textColor=colors.HexColor('#4F46E5')
        ))
        
        self.styles.add(ParagraphStyle(
            name='SubHeader',
            parent=self.styles['Heading3'],
            fontSize=12,
            spaceBefore=10,
            spaceAfter=5,
            textColor=colors.HexColor('#6366F1')
        ))
        
        self.styles.add(ParagraphStyle(
            name='CustomBody',
            parent=self.styles['Normal'],
            fontSize=10,
            spaceAfter=8,
            leading=14
        ))
        
        self.styles.add(ParagraphStyle(
            name='SmallGray',
            parent=self.styles['Normal'],
            fontSize=8,
            textColor=colors.gray
        ))
    
    def _create_header(self, title: str) -> List:
        """Create report header"""
        elements = []
        
        # Title
        elements.append(Paragraph(title, self.styles['CustomTitle']))
        
        # Date
        date_str = datetime.now(timezone.utc).strftime("%B %d, %Y")
        elements.append(Paragraph(
            f"Generated on {date_str}",
            self.styles['SmallGray']
        ))
        
        # Divider
        elements.append(Spacer(1, 20))
        elements.append(HRFlowable(
            width="100%",
            thickness=2,
            color=colors.HexColor('#7C3AED'),
            spaceBefore=5,
            spaceAfter=20
        ))
        
        return elements
    
    def _create_table(self, data: List[List], col_widths: List = None) -> Table:
        """Create a styled table"""
        table = Table(data, colWidths=col_widths)
        
        style = TableStyle([
            # Header row
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#7C3AED')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('TOPPADDING', (0, 0), (-1, 0), 12),
            
            # Data rows
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#F5F3FF')),
            ('TEXTCOLOR', (0, 1), (-1, -1), colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 8),
            ('TOPPADDING', (0, 1), (-1, -1), 8),
            
            # Alternating row colors
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#F5F3FF'), colors.white]),
            
            # Grid
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ])
        
        table.setStyle(style)
        return table
    
    async def export_research_report(self, db) -> bytes:
        """Export all research data as PDF"""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=50,
            leftMargin=50,
            topMargin=50,
            bottomMargin=50
        )
        
        elements = []
        
        # Header
        elements.extend(self._create_header("Etsy Research Report"))
        
        # Fetch data
        niches = await db.saved_niches.find({}, {"_id": 0}).to_list(100)
        products = await db.saved_product_ideas.find({}, {"_id": 0}).to_list(100)
        milestones = await db.milestones.find({}, {"_id": 0}).to_list(50)
        
        # Summary section
        elements.append(Paragraph("Summary", self.styles['SectionHeader']))
        summary_data = [
            ["Metric", "Count"],
            ["Saved Niches", str(len(niches))],
            ["Product Ideas", str(len(products))],
            ["Milestones Achieved", str(len(milestones))]
        ]
        elements.append(self._create_table(summary_data, [200, 100]))
        elements.append(Spacer(1, 20))
        
        # Niches section
        if niches:
            elements.append(Paragraph("Saved Niches", self.styles['SectionHeader']))
            niche_data = [["Niche Name", "Potential", "Notes"]]
            for niche in niches[:20]:  # Limit to 20
                niche_data.append([
                    niche.get('niche_name', 'N/A')[:30],
                    str(niche.get('potential_score', 'N/A')),
                    (niche.get('notes', '') or '')[:50]
                ])
            elements.append(self._create_table(niche_data, [150, 80, 250]))
            elements.append(Spacer(1, 20))
        
        # Products section
        if products:
            elements.append(Paragraph("Product Ideas", self.styles['SectionHeader']))
            product_data = [["Product Name", "Niche", "Price Est."]]
            for product in products[:20]:
                product_data.append([
                    product.get('name', 'N/A')[:35],
                    product.get('niche', 'N/A')[:25],
                    product.get('price_estimate', 'N/A')[:15]
                ])
            elements.append(self._create_table(product_data, [180, 150, 100]))
            elements.append(Spacer(1, 20))
        
        # Milestones section
        if milestones:
            elements.append(Paragraph("Milestones Achieved", self.styles['SectionHeader']))
            for milestone in milestones[:10]:
                elements.append(Paragraph(
                    f"✓ {milestone.get('milestone', 'N/A')}",
                    self.styles['CustomBody']
                ))
                if milestone.get('details'):
                    elements.append(Paragraph(
                        f"   {milestone.get('details')[:100]}",
                        self.styles['SmallGray']
                    ))
        
        # Footer
        elements.append(Spacer(1, 30))
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.gray))
        elements.append(Paragraph(
            "Generated by Scout AI - Etsy Store Builder Pro",
            self.styles['SmallGray']
        ))
        
        doc.build(elements)
        buffer.seek(0)
        return buffer.getvalue()
    
    async def export_progress_report(self, db) -> bytes:
        """Export progress and stats as PDF"""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=50,
            leftMargin=50,
            topMargin=50,
            bottomMargin=50
        )
        
        elements = []
        
        # Header
        elements.extend(self._create_header("Progress Report"))
        
        # Fetch stats
        tasks_completed = await db.daily_tasks.count_documents({"completed": True})
        total_interactions = await db.scout_conversations.count_documents({})
        patterns = await db.scout_patterns.find({}, {"_id": 0}).to_list(20)
        goals = await db.goals.find({}, {"_id": 0}).to_list(20)
        
        # Stats section
        elements.append(Paragraph("Your Journey Stats", self.styles['SectionHeader']))
        stats_data = [
            ["Metric", "Value"],
            ["Tasks Completed", str(tasks_completed)],
            ["Scout Interactions", str(total_interactions)],
            ["Patterns Learned", str(len(patterns))],
            ["Goals Set", str(len(goals))]
        ]
        elements.append(self._create_table(stats_data, [200, 150]))
        elements.append(Spacer(1, 20))
        
        # Patterns section
        if patterns:
            elements.append(Paragraph("What Scout Learned About You", self.styles['SectionHeader']))
            for pattern in patterns[:10]:
                ptype = pattern.get('type', 'pattern')
                freq = pattern.get('frequency', 1)
                elements.append(Paragraph(
                    f"• {ptype.replace('_', ' ').title()} (seen {freq}x)",
                    self.styles['CustomBody']
                ))
        
        # Goals section
        if goals:
            elements.append(Spacer(1, 15))
            elements.append(Paragraph("Your Goals", self.styles['SectionHeader']))
            for goal in goals:
                status = "✓" if goal.get('status') == 'completed' else "○"
                elements.append(Paragraph(
                    f"{status} {goal.get('goal', 'N/A')} ({goal.get('timeframe', 'ongoing')})",
                    self.styles['CustomBody']
                ))
        
        # Footer
        elements.append(Spacer(1, 30))
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.gray))
        elements.append(Paragraph(
            "Keep going! Consistency is the key to success.",
            self.styles['SmallGray']
        ))
        
        doc.build(elements)
        buffer.seek(0)
        return buffer.getvalue()
    
    async def export_daily_plan(self, day: int, tasks: List[Dict]) -> bytes:
        """Export daily plan as PDF"""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=50,
            leftMargin=50,
            topMargin=50,
            bottomMargin=50
        )
        
        elements = []
        
        # Header
        elements.extend(self._create_header(f"Day {day} Action Plan"))
        
        # Determine phase
        if day <= 7:
            phase = "Foundation Week"
        elif day <= 14:
            phase = "Creation Week"
        elif day <= 21:
            phase = "Launch Week"
        else:
            phase = "Scale Phase"
        
        elements.append(Paragraph(f"Phase: {phase}", self.styles['SubHeader']))
        elements.append(Spacer(1, 15))
        
        # Tasks
        elements.append(Paragraph("Today's Tasks", self.styles['SectionHeader']))
        
        for i, task in enumerate(tasks, 1):
            priority = task.get('priority', 'medium')
            priority_color = {
                'high': '#EF4444',
                'medium': '#F59E0B',
                'low': '#10B981'
            }.get(priority, '#6B7280')
            
            elements.append(Paragraph(
                f"<font color='{priority_color}'>●</font> Task {i}: {task.get('task', task.get('title', 'N/A'))}",
                self.styles['CustomBody']
            ))
            
            if task.get('time') or task.get('estimated_time'):
                elements.append(Paragraph(
                    f"   ⏱ {task.get('time') or task.get('estimated_time')}",
                    self.styles['SmallGray']
                ))
            elements.append(Spacer(1, 5))
        
        # Checkbox area
        elements.append(Spacer(1, 20))
        elements.append(Paragraph("Completion Checklist:", self.styles['SubHeader']))
        for i, task in enumerate(tasks, 1):
            elements.append(Paragraph(
                f"☐ Task {i} completed",
                self.styles['CustomBody']
            ))
        
        # Motivation
        elements.append(Spacer(1, 30))
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#7C3AED')))
        elements.append(Spacer(1, 10))
        elements.append(Paragraph(
            "💪 You've got this! Small consistent actions lead to big results.",
            self.styles['CustomBody']
        ))
        
        doc.build(elements)
        buffer.seek(0)
        return buffer.getvalue()
