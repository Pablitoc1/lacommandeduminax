-- « Mise en production » : l'app du Mac du PO qui met le site en production d'un clic.
-- Source de l'app, installée par deploy/mac/installer-bouton.sh (qui remplace __DEPOT__ par
-- le dossier du projet). Elle lance deploy/mac/bouton.sh, puis montre le résultat.

on run
	set depot to "__DEPOT__"
	set journal to (POSIX path of (path to home folder)) & "Library/Logs/minax-production.log"
	set titre to "Mise en production"
	set icone to path to resource "applet.icns"

	set progress description to titre
	set progress additional description to "Phrase secrète, confirmation, puis 1 à 2 minutes."
	set progress total steps to -1

	try
		set sortie to do shell script "/bin/bash " & quoted form of (depot & "/deploy/mac/bouton.sh")
	on error texteErreur
		set sortie to "erreur" & return & texteErreur
	end try

	set lignes to paragraphs of sortie
	set statut to item 1 of lignes
	set detail to ""
	if (count of lignes) > 1 then
		set AppleScript's text item delimiters to return
		set detail to (items 2 thru -1 of lignes) as text
		set AppleScript's text item delimiters to ""
	end if

	if statut is "en-ligne" then
		set r to display dialog "C'est en ligne." & return & return & detail buttons {"Ouvrir le site", "OK"} default button "OK" with title titre with icon icone
		if button returned of r is "Ouvrir le site" then open location "https://lacommandeduminax.com"
	else if statut is "annule" then
		display dialog "Annulé." & return & return & detail buttons {"OK"} default button "OK" with title titre with icon icone giving up after 5
	else if statut is "deja" then
		display dialog detail buttons {"OK"} default button "OK" with title titre with icon icone
	else
		set r to display dialog detail & return & return & "Le détail est copié quand tu cliques sur « Copier pour Claude »." buttons {"OK", "Copier pour Claude"} default button "Copier pour Claude" with title titre with icon stop
		if button returned of r is "Copier pour Claude" then
			try
				set the clipboard to (do shell script "cat " & quoted form of journal)
			end try
		end if
	end if
end run
