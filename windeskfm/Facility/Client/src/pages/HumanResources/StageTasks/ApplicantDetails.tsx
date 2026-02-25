import React from "react";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { useTranslation } from "react-i18next";

interface ApplicantDetailsProps {
  application?: any;
  documents?: any[];
}

export function ApplicantDetails({ application, documents }: ApplicantDetailsProps) {
  const { t } = useTranslation();
  const applicant = application?.applicant;
  if (!application) return null;

  return (
    <div className="grid">
      <div className="col-12 md:col-6">
        <div className="text-500 text-sm">{t("Application")}</div>
        <div className="font-medium mb-2">{application.applicationNumber}</div>

        <div className="text-500 text-sm">{t("Applicant")}</div>
        <div className="font-medium">
          {applicant?.firstName} {applicant?.lastName}
        </div>
        {applicant?.email && <div className="text-500 text-sm">{applicant?.email}</div>}
        {applicant?.phone && <div className="text-500 text-sm">{applicant?.phone}</div>}

        <div className="mt-3 text-500 text-sm">{t("Profile")}</div>
        <div className="text-600 text-sm">
          {applicant?.gender ? (
            <div>
              {t("Gender")}: {applicant.gender}
            </div>
          ) : null}
          {applicant?.birthDate ? (
            <div>
              {t("Birth Date")}: {applicant.birthDate}
            </div>
          ) : null}
          {applicant?.birthPlace ? (
            <div>
              {t("Birth Place")}: {applicant.birthPlace}
            </div>
          ) : null}
          {applicant?.maritalStatus ? (
            <div>
              {t("Marital Status")}: {applicant.maritalStatus}
            </div>
          ) : null}
          {typeof applicant?.numberOfChildren === "number" ? (
            <div>
              {t("Children")}: {applicant.numberOfChildren}
            </div>
          ) : null}
          {applicant?.residenceAddress ? (
            <div>
              {t("Address")}: {applicant.residenceAddress}
            </div>
          ) : null}
          {applicant?.preferredWorkLocation ? (
            <div>
              {t("Preferred Location")}: {applicant.preferredWorkLocation}
            </div>
          ) : null}
          {applicant?.profession ? (
            <div>
              {t("Profession")}: {applicant.profession}
            </div>
          ) : null}
        </div>
      </div>

      <div className="col-12 md:col-6">
        <div className="text-500 text-sm">{t("Education & Skills")}</div>
        <div className="text-600 text-sm">
          {applicant?.educationLevel ? (
            <div>
              {t("Education")}: {applicant.educationLevel}
            </div>
          ) : null}
          {applicant?.graduationYear ? (
            <div>
              {t("Graduation")}: {applicant.graduationYear}
            </div>
          ) : null}
          {applicant?.schoolNameAndDepartment ? (
            <div>
              {t("School")}: {applicant.schoolNameAndDepartment}
            </div>
          ) : null}
          {applicant?.skills?.length ? (
            <div>
              {t("Skills")}: {applicant.skills.join(", ")}
            </div>
          ) : null}
          {applicant?.languages?.length ? (
            <div>
              {t("Languages")}:
              <ul style={{ paddingLeft: 16 }}>
                {applicant.languages.map((l: any, idx: number) => (
                  <li key={idx}>{typeof l === "string" ? l : JSON.stringify(l)}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {applicant?.computerSkillLevel ? (
            <div>
              {t("Computer Skill")}: {applicant.computerSkillLevel}
            </div>
          ) : null}
        </div>
        <div className="mt-3 text-500 text-sm">{t("Legal & Health")}</div>
        <div className="text-600 text-sm">
          {typeof applicant?.hasAcceptedDeclaration === "boolean" ? (
            <div>
              {t("Accepted Declaration")}: {applicant.hasAcceptedDeclaration ? t("Yes") : t("No")}
            </div>
          ) : null}
          {typeof applicant?.hasCriminalRecord === "boolean" ? (
            <div>
              {t("Criminal Record")}: {applicant.hasCriminalRecord ? t("Yes") : t("No")}
            </div>
          ) : null}
          {typeof applicant?.hasPhysicalDisability === "boolean" ? (
            <div>
              {t("Physical Disability")}: {applicant.hasPhysicalDisability ? t("Yes") : t("No")}
            </div>
          ) : null}
          {applicant?.retirementStatus ? (
            <div>
              {t("Retirement Status")}: {applicant.retirementStatus}
            </div>
          ) : null}
          {applicant?.militaryStatus ? (
            <div>
              {t("Military Status")}: {applicant.militaryStatus}
            </div>
          ) : null}
          {applicant?.tcNumber ? (
            <div>
              {t("TC Number")}: {applicant.tcNumber}
            </div>
          ) : null}
          {applicant?.iskurRegistrationNumber ? (
            <div>
              {t("ISKUR Number")}: {applicant.iskurRegistrationNumber}
            </div>
          ) : null}
        </div>

        {applicant?.certifications?.length ? (
          <div className="mt-3 text-500 text-sm">
            {t("Certifications")}
            <ul className="mt-1" style={{ paddingLeft: 16 }}>
              {(applicant.certifications as any[]).map((c: any, idx: number) => (
                <li key={idx}>{String(c)}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {documents?.length ? (
          <div className="mt-3">
            <div className="text-500 text-sm mb-2">{t("Documents")}</div>
            {(() => {
              const cvDocs = documents.filter((d: any) => d?.documentType === "CV");
              const photoDocs = documents.filter((d: any) => d?.documentType === "PHOTO");
              const otherDocs = documents.filter((d: any) => d?.documentType !== "CV" && d?.documentType !== "PHOTO");

              const Section = ({ title, items }: { title: string; items: any[] }) =>
                items?.length ? (
                  <div className="mb-3">
                    <div className="text-500 text-sm mb-1">{title}</div>
                    <div className="flex flex-column gap-2">
                      {items.map((d: any) => (
                        <div
                          key={d?.url}
                          className="p-2 border-1 surface-border border-round flex align-items-center justify-content-between"
                        >
                          <div className="flex align-items-center gap-2">
                            <div className="font-medium">{d?.name}</div>
                            {Array.isArray(d?.tag) && d.tag.length > 0 && (
                              <div className="flex gap-1">
                                {d.tag.map((tg: string, i: number) => (
                                  <Tag key={`${d?.url}-${i}`} value={tg} severity="info" />
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <a href={d?.url} target="_blank" rel="noreferrer">
                              <Button type="button" icon="pi pi-eye" className="p-button-text" tooltip={t("Preview")} />
                            </a>
                            <a href={d?.url} download>
                              <Button
                                type="button"
                                icon="pi pi-download"
                                className="p-button-text"
                                tooltip={t("Download")}
                              />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null;

              return (
                <>
                  <Section title={t("CV")} items={cvDocs} />
                  <Section title={t("Photo")} items={photoDocs} />
                  <Section title={t("Other Documents")} items={otherDocs} />
                </>
              );
            })()}
          </div>
        ) : null}
      </div>
    </div>
  );
}
