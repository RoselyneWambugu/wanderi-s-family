-- One person per phone number: 0712..., +254 712... and spaced forms count as the same.
create unique index contacts_phone_key on contacts (right(regexp_replace(phone, '\D', '', 'g'), 9))
  where regexp_replace(phone, '\D', '', 'g') <> '';
