import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PublicAssistantService, PublicAssistantTurn, reportFileProblem } from './public-assistant.service';
import { environment } from '../../../../environments/environment';

describe('PublicAssistantService', () => {
  let service: PublicAssistantService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiBaseUrl || 'http://localhost:8080'}/api/ai/public`;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(PublicAssistantService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('sends the question with only the last six messages', () => {
    const history: PublicAssistantTurn[] = Array.from({ length: 9 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      text: `m${i}`,
    }));
    service.ask('What does it cost?', history).subscribe((reply) => expect(reply.response).toBe('Free to join.'));

    const req = httpMock.expectOne(`${base}/ask`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.message).toBe('What does it cost?');
    expect(req.request.body.history.length).toBe(6);
    expect(req.request.body.history[0].text).toBe('m3');
    req.flush({ success: true, response: 'Free to join.' });
  });

  it('uploads the report as the "file" field', () => {
    const file = new File(['%PDF-1.4'], 'report.pdf', { type: 'application/pdf' });
    service.explainReport(file).subscribe();

    const req = httpMock.expectOne(`${base}/explain-report`);
    expect(req.request.body instanceof FormData).toBeTrue();
    expect((req.request.body as FormData).get('file')).toBeTruthy();
    req.flush({ success: true, response: '- All values within range.', note: 'Not a diagnosis.' });
  });
});

describe('reportFileProblem', () => {
  it('accepts PDF, JPG and PNG files up to 5 MB', () => {
    expect(reportFileProblem(new File(['x'], 'report.PDF'))).toBeNull();
    expect(reportFileProblem(new File(['x'], 'scan.jpeg'))).toBeNull();
    expect(reportFileProblem(new File(['x'], 'scan.png'))).toBeNull();
  });

  it('refuses missing, empty, unsupported and large files', () => {
    expect(reportFileProblem(null)).toContain('Choose');
    expect(reportFileProblem(new File([], 'report.pdf'))).toContain('empty');
    expect(reportFileProblem(new File(['x'], 'report.docx'))).toContain('Only PDF');
    expect(reportFileProblem(new File(['x'], 'report'))).toContain('Only PDF');
    const big = new File([new Uint8Array(5_000_001)], 'report.pdf');
    expect(reportFileProblem(big)).toContain('too large');
  });
});
