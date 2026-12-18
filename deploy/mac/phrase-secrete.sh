#!/bin/bash
# Fenêtre qui demande la phrase secrète de la clé de production, pour ssh (SSH_ASKPASS).
# ssh lance ce script et lit la phrase sur sa sortie : elle n'est ni affichée, ni écrite, ni gardée.
# Toute autre question de ssh (serveur inconnu, mot de passe…) est refusée : la mise en production
# s'arrête sans rien changer.
invite="${1:-}"
case "$invite" in
  *assphrase*) ;;
  *) echo "Question de ssh refusée par le bouton : $invite" >&2; exit 1 ;;
esac

icone="$HOME/Applications/Mise en production.app/Contents/Resources/applet.icns"
osascript - "$icone" <<'FIN' || { echo "MINAX_ANNULE : phrase secrète annulée" >&2; exit 1; }
on run argv
	activate
	set titre to "Mise en production"
	set question to "Phrase secrète de la clé de production"
	try
		set icone to (POSIX file (item 1 of argv)) as alias
		set r to display dialog question default answer "" with hidden answer buttons {"Annuler", "Continuer"} default button "Continuer" cancel button "Annuler" with title titre with icon icone
	on error number n
		if n is -128 then error number -128
		set r to display dialog question default answer "" with hidden answer buttons {"Annuler", "Continuer"} default button "Continuer" cancel button "Annuler" with title titre with icon note
	end try
	return text returned of r
end run
FIN
