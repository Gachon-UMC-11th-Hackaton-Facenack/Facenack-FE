import Button from "./Button";
import Modal from "./Modal";
import { TERMS_DOCUMENTS, type TermsType } from "../data/terms";

interface TermsModalProps {
  type: TermsType;
  onClose: () => void;
  onAgree?: () => void;
}

export default function TermsModal({
  type,
  onClose,
  onAgree,
}: TermsModalProps) {
  const document = TERMS_DOCUMENTS[type];
  const titleId = `terms-title-${type}`;

  const handleConfirm = () => {
    onAgree?.();
    onClose();
  };

  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      className="terms-dialog w-[min(640px,calc(100vw-32px))] max-w-none"
    >
      <div className="flex min-h-0 flex-col gap-5">
        <h2 id={titleId} className="shrink-0 text-title-m text-neutral-900">
          {document.title}
        </h2>

        <div className="terms-scroll-frame">
          <div className="terms-scrollbar h-[480px] overflow-y-auto px-6 py-6 pr-4">
            <div className="flex flex-col gap-5">
              {document.sections.map((section) => (
                <section key={section.heading} className="flex flex-col gap-1">
                  <h3 className="text-body text-neutral-900">
                    {section.heading}
                  </h3>
                  <div className="text-body leading-6 text-neutral-600">
                    {section.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>

        <Button
          onClick={handleConfirm}
          className="w-full shrink-0 !rounded-2xl"
        >
          확인
        </Button>
      </div>
    </Modal>
  );
}
