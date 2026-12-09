
import {
    PDFDocument,
    StandardFonts,
    rgb,
} from 'pdf-lib';

const MM_TO_POINTS = 72 / 25.4;

const PAGE_WIDTH = 210 * MM_TO_POINTS;
const PAGE_HEIGHT = 297 * MM_TO_POINTS;

const PAGE_MARGIN = 12 * MM_TO_POINTS;

const HEADER_HEIGHT = 16 * MM_TO_POINTS;
const FOOTER_HEIGHT = 16 * MM_TO_POINTS;

const TITLE = 'Annual Expense Report';

const DISCLAIMER =
    'This report contains user-recorded expenses and does not ' +
    'replace original receipts, invoices or official tax documentation.';

const TITLE_FONT_SIZE = 18;
const DISCLAIMER_FONT_SIZE = 8;

export const PDF_CONTENT_WIDTH =
    PAGE_WIDTH - PAGE_MARGIN * 2;

export const PDF_CONTENT_HEIGHT =
    PAGE_HEIGHT -
    PAGE_MARGIN * 2 -
    HEADER_HEIGHT -
    FOOTER_HEIGHT;

export async function applyAnnualReportPageLayout(
    sourceBytes: Uint8Array,
): Promise<Uint8Array> {
    const sourceDocument =
        await PDFDocument.load(sourceBytes);

    const outputDocument =
        await PDFDocument.create();

    const titleFont =
        await outputDocument.embedFont(
            StandardFonts.HelveticaBold,
        );

    const bodyFont =
        await outputDocument.embedFont(
            StandardFonts.Helvetica,
        );

    const sourcePages =
        sourceDocument.getPages();

    if (sourcePages.length === 0) {
        throw new Error(
            'The generated report contains no pages.',
        );
    }

    const textColor = rgb(
        15 / 255,
        23 / 255,
        42 / 255,
    );

    const secondaryColor = rgb(
        100 / 255,
        116 / 255,
        139 / 255,
    );

    const borderColor = rgb(
        148 / 255,
        163 / 255,
        184 / 255,
    );

    for (const sourcePage of sourcePages) {
        const embeddedPage =
            await outputDocument.embedPage(
                sourcePage,
            );

        const page = outputDocument.addPage([
            PAGE_WIDTH,
            PAGE_HEIGHT,
        ]);

        const scale = Math.min(
            PDF_CONTENT_WIDTH /
            embeddedPage.width,
            PDF_CONTENT_HEIGHT /
            embeddedPage.height,
            1,
        );

        const contentWidth =
            embeddedPage.width * scale;

        const contentHeight =
            embeddedPage.height * scale;

        const contentTop =
            PAGE_HEIGHT -
            PAGE_MARGIN -
            HEADER_HEIGHT;

        const contentX =
            PAGE_MARGIN +
            (PDF_CONTENT_WIDTH - contentWidth) / 2;

        // Financial content
        page.drawPage(embeddedPage, {
            x: contentX,
            y: contentTop - contentHeight,
            width: contentWidth,
            height: contentHeight,
        });

        // Repeating title
        page.drawText(TITLE, {
            x: PAGE_MARGIN,
            y:
                PAGE_HEIGHT -
                PAGE_MARGIN -
                TITLE_FONT_SIZE,
            size: TITLE_FONT_SIZE,
            font: titleFont,
            color: textColor,
        });

        // Footer separator
        const footerTop =
            PAGE_MARGIN + FOOTER_HEIGHT;

        page.drawLine({
            start: {
                x: PAGE_MARGIN,
                y: footerTop - 4,
            },
            end: {
                x: PAGE_WIDTH - PAGE_MARGIN,
                y: footerTop - 4,
            },
            thickness: 0.5,
            color: borderColor,
        });

        // Repeating disclaimer
        page.drawText(DISCLAIMER, {
            x: PAGE_MARGIN,
            y: footerTop - 16,
            size: DISCLAIMER_FONT_SIZE,
            font: bodyFont,
            color: secondaryColor,
            maxWidth: PDF_CONTENT_WIDTH,
            lineHeight: 11,
        });
    }

    outputDocument.setTitle(TITLE);

    return outputDocument.save();
}
