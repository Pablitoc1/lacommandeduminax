#!/bin/bash
# Fenêtre de confirmation de la mise en production (appelée par deploy/production.sh, MINAX_CONFIRMER).
#     confirmer.sh <version> <état du serveur>
# Réussit seulement si le PO clique sur « Mettre en ligne ». Aucun bouton n'est choisi d'avance :
# un Entrée de trop après la phrase secrète ne lance rien.
version="$1"
etat="${2:-}"
actuelle="$(awk '$1=="production"{print $2}' <<< "$etat")"
[ "$actuelle" = "aucune" ] || actuelle="${actuelle:0:8}"

icone="$HOME/Applications/Mise en production.app/Contents/Resources/applet.icns"
osascript - "${version:0:8}" "${actuelle:-aucune}" "$icone" <<'FIN' > /dev/null
on run argv
	activate
	set titre to "Mise en production"
	set question to "Mettre en ligne la version " & item 1 of argv & " ?" & return & return & "En ligne aujourd'hui : " & item 2 of argv
	try
		set icone to (POSIX file (item 3 of argv)) as alias
		display dialog question buttons {"Annuler", "Mettre en ligne"} cancel button "Annuler" with title titre with icon icone
	on error number n
		if n is -128 then error number -128
		display dialog question buttons {"Annuler", "Mettre en ligne"} cancel button "Annuler" with title titre with icon note
	end try
end run
FIN
