"""Configurable TLS SMTP delivery; no message persistence."""

import smtplib
import ssl
from email.message import EmailMessage
from typing import Protocol

from app.core.config import Settings


class DeliveryProvider(Protocol):
    def deliver(self, name: str, email: str, subject: str, message: str) -> bool: ...


class SmtpDeliveryProvider:
    def __init__(self, settings: Settings) -> None:
        if not all(
            (
                settings.contact_smtp_host,
                settings.contact_smtp_user,
                settings.contact_smtp_password,
                settings.contact_from_email,
                settings.contact_to_email,
            )
        ):
            raise ValueError("Contact delivery is not configured")
        self.settings = settings

    def deliver(self, name: str, email: str, subject: str, message: str) -> bool:
        settings = self.settings
        mail = EmailMessage()
        mail["From"] = settings.contact_from_email
        mail["To"] = settings.contact_to_email
        mail["Reply-To"] = email
        mail["Subject"] = f"Portfolio contact: {subject}"
        mail.set_content(f"From: {name} <{email}>\n\n{message}")
        context = ssl.create_default_context()
        if settings.contact_smtp_port == 465:
            with smtplib.SMTP_SSL(
                settings.contact_smtp_host, 465, timeout=5, context=context
            ) as smtp:
                smtp.login(settings.contact_smtp_user, settings.contact_smtp_password)
                refused = smtp.send_message(mail)
        else:
            with smtplib.SMTP(settings.contact_smtp_host, 587, timeout=5) as smtp:
                smtp.starttls(context=context)
                smtp.login(settings.contact_smtp_user, settings.contact_smtp_password)
                refused = smtp.send_message(mail)
        return not refused
